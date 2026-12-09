const sharp = require('sharp');
const logger = require('../logger');
const fs = require('fs');
const { AttachmentBuilder } = require('discord.js');
const axios = require('axios');
const path = require('path');

// command name/alias -> step name. Steps can be chained: h.obl 2 circle stretch 3
const STEP_ALIASES = {
    obl: 'obliterate',
    obliterate: 'obliterate',
    zamch: 'zamch',
    zoomandmaintaincurrenthance: 'zamch',
    stretch: 'stretch',
    vstretch: 'vstretch',
    circle: 'circle',
    speed: 'speed',
};
const MAX_STEPS = 6;
// browsers/discord treat gif frame delays under 20ms as 100ms, so never go below this
const MIN_FRAME_DELAY = 20;
class ImageManipluator {

    constructor() {
        sharp.cache(false);
    }

    async getImage (url) {
        let imagePath;
        const ext = path.extname(url).split('?')[0].toLowerCase();
        const res = await axios({
            method: 'get',
            url: url,
            responseType: 'stream'
        });
        return new Promise((resolve, reject) => {
            res.data.pipe(fs.createWriteStream(`./image-manip/image.${ext}`).on('error', reject).once('close', () => {
                imagePath = `./image.${ext}`;
                resolve(`./image-manip/image.${ext}`)}));
        });
    }

    // true if the message (prefix already removed) starts with an image command
    isImageCommand(str) {
        const first = str.trim().split(/\s+/)[0]?.toLowerCase();
        return !!STEP_ALIASES[first];
    }

    // "obl 2 > circle stretch 3" -> [{ name: 'obliterate', arg: 2 }, { name: 'circle' }, { name: 'stretch', arg: 3 }]
    // separators like > | , are optional and unknown words are skipped. Only the first MAX_STEPS steps are kept.
    parseSteps(str) {
        const tokens = str.toLowerCase().split(/[\s>|,]+/).filter(Boolean);
        const steps = [];
        for (const token of tokens) {
            const name = STEP_ALIASES[token];
            if (name) {
                steps.push({ name });
            } else if (!isNaN(parseFloat(token)) && steps.length && steps[steps.length - 1].arg === undefined) {
                steps[steps.length - 1].arg = parseFloat(token);
            }
            // anything else (unknown words, extra numbers) is ignored
        }
        return steps.slice(0, MAX_STEPS);
    }

    // downloads the image once, runs each step on it in order, then sends the result
    async run(imageUrl, channel, str) {
        if(!this.legalAttachment(imageUrl)) {
            channel.send('Invalid file type');
            return;
        }
        const steps = this.parseSteps(str);
        const imagePath = await this.getImage(imageUrl);
        const infile = imagePath.match(/[^\\/]+$/)[0];
        const ext = path.extname(infile).toLowerCase();
        let outPath;
        try {
            const img = {
                buffer: fs.readFileSync(imagePath),
                animated: ext === '.gif',
            };
            for (const step of steps) {
                logger.info(`Image step: ${step.name}${step.arg !== undefined ? ` ${step.arg}` : ''}`);
                await this[`step_${step.name}`](img, step.arg);
                // keep intermediate results lossless so quality loss only comes from the steps themselves.
                // frame delays are carried along in the buffer, so steps that change them (speed) set img.delay once
                img.buffer = await (img.animated
                    ? img.pipeline.webp({ lossless: true, effort: 0, ...(img.delay && { delay: img.delay }) })
                    : img.pipeline.png()).toBuffer();
                delete img.delay;
            }

            // stretched gifs go out as webp (gif encoding of huge frames tends to fail), otherwise keep the original format
            let outExt;
            let out = sharp(img.buffer, { animated: img.animated });
            if (img.animated) {
                outExt = steps.some(s => s.name === 'stretch' || s.name === 'vstretch') ? '.webp' : '.gif';
                out = outExt === '.webp' ? out.webp({ effort: 6, quality: 80 }) : out.gif();
            } else if (ext === '.jpg' || ext === '.jpeg') {
                outExt = '.jpg';
                out = out.flatten({ background: '#ffffff' }).jpeg();
            } else if (ext === '.webp') {
                outExt = '.webp';
                out = out.webp();
            } else {
                outExt = '.png';
                out = out.png();
            }
            outPath = `./image-manip/${infile}-outfile${outExt}`;
            await out.toFile(outPath);

            const attachment = new AttachmentBuilder(outPath);
            await channel.send({ files: [attachment] });
        } catch (e) {
            logger.error(e);
            channel.send(`An error occurred. Try again if you want. ${e}`);
        }
        try {
            if (outPath && fs.existsSync(outPath)) fs.unlinkSync(outPath);
            fs.unlinkSync(imagePath);
        } catch (e) {
            logger.error(`Error during file deletion ${e}`);
        }
    }

    // Each step reads img.buffer and sets img.pipeline to a sharp instance with the result.
    // Animated images stay animated through every step.

    async step_obliterate(img, ratio = 1) {
        // ratio affects the intensity of the obliteration. > 1 is more intense, < 1 is less intense
        // if ratio < 0.1 it sets to 0.1 to avoid the intention of reducing obliteration ending up obliterating more at extreme values
        const cleanedRatio = ratio < 0.1 ? 0.1 : ratio;
        const shrinkWidth = Math.max(Math.round(50 / cleanedRatio), 1);
        const { width } = await sharp(img.buffer, { animated: img.animated }).metadata();
        const opts = { animated: img.animated };
        const shrunk = await sharp(img.buffer, opts).resize({ width: shrinkWidth }).toBuffer();
        const big = await sharp(shrunk, opts).resize({ width: 2000 }).toBuffer();
        img.pipeline = sharp(big, opts).resize({ width });
    }

    async step_zamch(img) {
        // for animated images extract/resize apply to each frame, so use the frame height rather than the full stacked height
        const meta = await sharp(img.buffer, { animated: img.animated }).metadata();
        const width = meta.width;
        const height = meta.pageHeight || meta.height;
        const sideBuffer = Math.floor(width * 0.25);
        const topBuffer = Math.floor(height * 0.25);
        img.pipeline = sharp(img.buffer, { animated: img.animated })
            .extract({ left: sideBuffer, top: topBuffer, width: width - sideBuffer * 2, height: height - topBuffer * 2 })
            .resize(width, height);
    }

    async step_stretch(img, mult = 3, vertical = false) {
        const meta = await sharp(img.buffer, { animated: img.animated }).metadata();
        const frameHeight = meta.pageHeight || meta.height;
        const resize = vertical
            ? { height: Math.round(frameHeight * mult), fit: sharp.fit.fill }
            : { width: Math.round(meta.width * mult), fit: sharp.fit.fill };
        logger.info(`Stretching image to ${JSON.stringify(resize)}`);
        img.pipeline = sharp(img.buffer, { animated: img.animated }).resize(resize);
    }

    async step_vstretch(img, mult = 3) {
        return this.step_stretch(img, mult, true);
    }

    async step_circle(img, size = 1) {
        const cleanedSize = Math.min(Math.max(size, 0.25), 5);
        const meta = await sharp(img.buffer, { animated: img.animated }).metadata();
        const frameHeight = meta.pageHeight || meta.height;
        const overlay = Buffer.from(this.circleAndArrowSvg(meta.width, frameHeight, cleanedSize));
        // tile repeats the overlay down every frame of an animated image
        img.pipeline = sharp(img.buffer, { animated: img.animated })
            .composite([{ input: overlay, top: 0, left: 0, tile: img.animated }]);
    }

    // speeds up (mult > 1) or slows down (mult < 1) an animated image by scaling its frame delays.
    // if frames would end up faster than MIN_FRAME_DELAY, frames get skipped instead (their time is added to the kept frame).
    // no upper limit: if it's so fast that fewer than 3 frames would be left, it becomes the first, middle and last frames
    // at max speed
    async step_speed(img, mult = 2) {
        // nothing to speed up on a still image, so pass it through untouched
        if (!img.animated) {
            img.pipeline = sharp(img.buffer);
            return;
        }
        const cleanedMult = Math.max(mult, 0.1);
        const meta = await sharp(img.buffer, { animated: true }).metadata();
        const pages = meta.pages || 1;
        const frameHeight = meta.pageHeight || meta.height;
        // delays of 0/10ms play at 100ms in browsers, so treat them as that
        const delays = Array.from({ length: pages }, (_, i) => {
            const d = meta.delay?.[i];
            return d && d >= MIN_FRAME_DELAY ? d : 100;
        }).map(d => d / cleanedMult);

        // group frames so every output frame lasts at least MIN_FRAME_DELAY; the first frame of each group is kept
        let groups = [];
        for (let i = 0; i < pages; i++) {
            const group = { frame: i, delay: delays[i] };
            while (group.delay < MIN_FRAME_DELAY && i + 1 < pages) group.delay += delays[++i];
            groups.push(group);
        }
        // too fast for this gif's length: keep first, middle and last frames at max speed
        // (gifs with fewer than 3 frames just keep all of theirs)
        if (groups.length < Math.min(3, pages)) {
            const keep = [...new Set([0, Math.floor((pages - 1) / 2), pages - 1])];
            groups = keep.map(frame => ({ frame, delay: MIN_FRAME_DELAY }));
        }
        // gifs store delays in 10ms steps, so round the running total instead of each frame (e.g. 75ms frames
        // become 70/80/70/80...) to keep the overall length accurate instead of every frame rounding the same way
        let elapsed = 0;
        let roundedElapsed = 0;
        const newDelays = groups.map(g => {
            elapsed += g.delay;
            const next = Math.round(elapsed / 10) * 10;
            const d = Math.min(Math.max(next - roundedElapsed, MIN_FRAME_DELAY), 65535);
            roundedElapsed += d;
            return d;
        });
        logger.info(`Speed x${cleanedMult}: ${pages} frames -> ${groups.length} frames`);

        if (groups.length === pages) {
            img.pipeline = sharp(img.buffer, { animated: true });
        } else {
            // sharp can't build an animation from a list of frames, so take an animation with the right
            // number of frames (the first N) and paint the kept frames over the whole thing
            const frames = await Promise.all(groups.map(g =>
                sharp(img.buffer, { page: g.frame }).ensureAlpha().raw().toBuffer()));
            img.pipeline = sharp(img.buffer, { animated: true, pages: groups.length })
                .composite([{
                    input: Buffer.concat(frames),
                    raw: { width: meta.width, height: frameHeight * groups.length, channels: 4 },
                    blend: 'source',
                    top: 0,
                    left: 0,
                }]);
        }
        img.delay = newDelays;
    }

    // builds an svg with a red circle somewhere random and an arrow pointing at it.
    // size multiplies the circle size (1 = default, 2 = twice as big, etc)
    circleAndArrowSvg(width, height, size = 1) {
        const rand = (min, max) => Math.random() * (max - min) + min;
        // random spot in [min, max], or the middle if the range is empty (circle too big to move around)
        const randRange = (min, max) => min < max ? rand(min, max) : (min + max) / 2;
        const minDim = Math.min(width, height);
        // lines get thicker with bigger circles, but not as fast as the circle grows
        const stroke = Math.max(3, Math.round(minDim * 0.015 * Math.sqrt(size)));

        // circle: slightly lopsided like it was drawn by hand, never bigger than the image
        const maxRadius = minDim * 0.42;
        const rx = Math.min(minDim * rand(0.11, 0.19) * size, maxRadius);
        const ry = Math.min(rx * rand(0.75, 1.15), maxRadius);
        const cx = randRange(Math.max(width * 0.15, stroke) + rx, Math.min(width * 0.85, width - stroke) - rx);
        const cy = randRange(Math.max(height * 0.15, stroke) + ry, Math.min(height * 0.85, height - stroke) - ry);
        const tilt = rand(-20, 20);

        // arrow: pick a random direction whose tail stays on the image. if the circle is so big there's no room,
        // try shorter arrows, and if even a short one won't fit just leave the arrow out
        const fullArrowLen = minDim * rand(0.15, 0.3) * Math.sqrt(size);
        const gap = stroke * 2;
        const margin = stroke * 2;
        let arrow;
        for (const lenFactor of [1, 0.7, 0.45]) {
            const len = fullArrowLen * lenFactor;
            if (len < stroke * 6) break;
            for (let i = 0; i < 30 && !arrow; i++) {
                const a = rand(0, Math.PI * 2);
                const tx = cx + Math.cos(a) * (rx + gap);
                const ty = cy + Math.sin(a) * (ry + gap);
                const sx = tx + Math.cos(a) * len;
                const sy = ty + Math.sin(a) * len;
                if (sx > margin && sx < width - margin && sy > margin && sy < height - margin) {
                    arrow = { angle: a, tipX: tx, tipY: ty, tailX: sx, tailY: sy, len };
                }
            }
            if (arrow) break;
        }

        const f = (n) => n.toFixed(1);
        let arrowSvg = '';
        if (arrow) {
            const { angle, tipX, tipY, tailX, tailY, len } = arrow;
            // arrowhead: two short lines angled back from the tip toward the tail
            const headLen = Math.max(stroke * 4, len * 0.3);
            const headSpread = Math.PI / 6;
            const h1x = tipX + Math.cos(angle + headSpread) * headLen;
            const h1y = tipY + Math.sin(angle + headSpread) * headLen;
            const h2x = tipX + Math.cos(angle - headSpread) * headLen;
            const h2y = tipY + Math.sin(angle - headSpread) * headLen;
            arrowSvg = `<line x1="${f(tailX)}" y1="${f(tailY)}" x2="${f(tipX)}" y2="${f(tipY)}"/>
                <polyline points="${f(h1x)},${f(h1y)} ${f(tipX)},${f(tipY)} ${f(h2x)},${f(h2y)}"/>`;
        }

        return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
            <g fill="none" stroke="#ff0000" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">
                <ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(tilt)} ${f(cx)} ${f(cy)})"/>
                ${arrowSvg}
            </g>
        </svg>`;
    }

    legalAttachment(imageUrl) {
        const legalExts = ['.png', '.jpg', '.gif', '.jpeg', '.webp'];
        return legalExts.some((ext) => imageUrl.includes(ext));
    }

    cleanImgDir() {
        const files = fs.readdirSync('./image-manip/');
        for (const file of files) {
            if (file === 'index.js') continue;
            const fullPath = path.join('./image-manip/', file);
            try {
                const stat = fs.lstatSync(fullPath);
                if (stat.isDirectory()) {
                    fs.rmSync(fullPath, { recursive: true, force: true });
                } else {
                    fs.unlinkSync(fullPath);
                }
            } catch (e) {
                logger.error(`Error deleting ${fullPath}: ${e}`);
            }
        }
    }
}

module.exports = ImageManipluator;
