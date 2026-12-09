function help(command) {   
    //these will be in order of addition as of Mar. 8, 2022
    switch(command) {    
        case 'gandhi':
            return `Using 'h.gandhi' will dispense one of Gandhi's glorious and enlightened quotes. You can add a number afterwards to select a specific quote. Using 'h.ngandhi' will send from the newest 40% of quotes added. Quote count always rising!* \n\n*Quote count not actually always rising`;
            
        case 'help wyd':
            return `You can use numbers or *super secret phrases* to select specific sentence templates. Format as {#}`;
            
        case 'food':
            return `You can use \`h.food\` to get a random food order that will be 100% super tasty. You can put \`"plain"\` and/or \`"group"\`/\`"round"\` after to get some other results!`;
            
        case 'drink':
            return `You can use \`h.drink\` to get a delicious drink that will satiate your thirst guaranteed. You can put \`"mystery"\` and/or \`"group"\`/\`"round"\` after to get some other results!`;
            
        case 'acro':
            return `Enter a message that has the same number of words that start with the letters provided. Make sure not to use too many spaces! It'll not work! You can also input a custom sequence of letters after the command to use those instead.`;
            
        case 'madlibs':
            return `Madlibs is triggered by using the command \`h.mad\`. Join with \`h.j\` to get started, then simply type a message for your submission whenever it's your turn. \nYou can enter the name of a story after \`h.mad\` to do a specific template. \nUse \`h.help madlibs+\` and \`h.help madlibs++\` for extra info and commands.`;
            
        case 'mad':
            return `Madlibs is triggered by using the command \`h.mad\`. Join with \`h.j\` to get started, then simply type a message for your submission whenever it's your turn. \nYou can enter the name of a story after \`h.mad\` to do a specific template. \nUse \`h.help madlibs+\` and \`h.help madlibs++\` for extra info and commands.`;
            
        case 'madlibs+':
            return `Calling other honbot commands will not *be* your turn, so feel free to use the new example word commands during your turn (\`h.help words\` for more info). \`h.pass\` if you want to skip your turn, giving the next player a new random prompt from the story. \`h.votekick\` gives the current player 20s to submit or be kicked. \`h.stopmad\` will stop the current game and reset so that it isn't locked out. \`h.help madlibs++\` for a few more.`;
            
        case 'madlibs++':
            return `The stories are chosen without replacement, meaning as you play more, the stories will be removed from the pool of possible stories. Use \`h.remaining\` to view which stories are left, and also to get the names of them. To reset them, either play until all are used or use the \`h.resetstories\` command.`;
            
        case 'words':
            return `There are several commands for the word example functions. \`h.noun\` for example will output a few nouns from the \`h.wyd\` noun pool. The other commands are as follows:\n \`h.noun\`, \`h.verb\`, \`h.iverb\`, \`h.adjective\`, \`h.adverb\`, \`h.people\`, \`h.location\`, and \`h.preposition\``;
            
        case 'sugg':
            return `Type in a suggestion afterwards, in the format of TITLE | SUGGESTION TEXT. The title is optional, but recommended for clarity. (the | character separates title/suggestion)`;
            
        case 'suggest':
            return `Type in a suggestion afterwards, in the format of TITLE | SUGGESTION TEXT. The title is optional, but recommended for clarity. (the | character separates title/suggestion)`;
            
        case 'banish': 
            return `(ADMIN) Just as the name implies, this command allows you to ban(ish) users from Honbot commands. Undo with unbanish. This exists for a reason. You know who you are.`;
        
        case 'conversions':
        case 'conversion':
            return `There are conversions for metric units to freedom units. Currently supported: Celcius, Km, Kg and CAD to their American counterparts. Also chirps. Functions are noted by (abbreviated unit)2(abbreviated unit). **Ex: f2c 90 or km2mi 45**`

        case 'image':
        case 'images':
            return `Image commands work on an image (png/jpg/gif/webp) sent as an attachment: **obl**, **zamch**, **stretch**, **vstretch**, **circle** and **speed** (gifs only). They can be **chained** in one message and run left to right, with any number going right after its command.\n**Ex: h.obl 2 circle** crunches the image then circles something. **h.zamch circle stretch 2** zooms, circles, then makes it wide.\nUp to 6 steps. Gifs stay animated. Use \`h.help <command>\` for each one.`

        case 'obl':
        case 'obliterate':
            return `Absolutely destroy the quality of any image sent as an attachment. Customize the amount of obliteration with a number from 0.1 (less) to 50 (more). 5+ stops being intelligible. (Might take a second to process) Chainable with other image commands, see \`h.help image\`.`

        case 'zamch':
        case 'zoomandmaintaincurrenthance':
            return `Zoom in and maintain the current hance. Chainable with other image commands, see \`h.help image\`.`

        case 'number':
            return `Get a random number generated between 0 and the max safe int (like 9 quadrillion). **Customize the maximum** by typing a number after the command. Type yet another number after that to specify how many you'd like to generate. **Ex: h.number 100 5** -Generates 5 numbers between 0 and 100`;

        case 'maketeams':
            return `Create two even teams from a list names separated by commas`
        case 'mt':
            return `Create two even teams from a list names separated by commas`

        case 'gtn':
            return `Generate a random team name made of a color and an animal.`
        
        case 'gtna':
            return `Generate a random team name made of a color and an animal, but it will use alliteration (same letter starts both).`

        case 'tags':
            return `Get a list of all the h.wyd tags you can use for different templates (it won't tell you what it's for, just the tags themselves).`

        case 'honbux':
            return `**h.daily** to daily Honbux | **h.cfbux** to bet honbux on a coin flip! Type a number to bet and then 'tails' or 'heads' to bet on the result. | **h.honbalance** to check your balance. | **h.top** to see whose top dawg in the server. | **h.wheel** to spin the wheel of gambling.`

        case 'wheel':
            return `**h.wheel <bet number> <risk value>** | The risk values are **lowest** | **low** | **medium** | **high** | **extreme**.\nThe higher the risk, the less likely you are to win, but a much higher payout if you do win. Payout is 1.25x to 8x (lowest >> extreme).\nMinimum bet is 500, maximum is 5000, with a 10h cooldown.`
        
        case 'hoagie':
            return `h.hoagie gives you a picture of a hoagie. And its legal name.`

        case 'letter':
            return `h.letter will give you a letter. You can specify a starting letter to get a subset.`
        
        case 'yugioh':
            return `Gives you a random card art image. Filename may not mean anything so good luck!`

        case 'ithw':
            return `Tells you if the house is winning in regards to honbux gambling and by how much.`

        case 'stretch':
            return `Stretch an image horizontally by a specified multiplier. Attach an image and use \`h.stretch <multiplier>\`. Example: \`h.stretch 2\` will double the width of the image. Use \`h.vstretch\` to stretch vertically instead. Chainable with other image commands, see \`h.help image\`.`
        
        case 'speed':
            return `Speed up or slow down a gif. Attach a gif and use \`h.speed <multiplier>\`. Above 1 is faster, below 1 is slower (minimum 0.1, no maximum, default 2). Example: \`h.speed 2\` plays twice as fast, \`h.speed 0.5\` plays at half speed. Really big speedups skip frames since gifs can't play faster than 50fps. Chainable with other image commands, see \`h.help image\`.`

        case 'vstretch':
            return `Stretch an image vertically by a specified multiplier. Attach an image and use \`h.vstretch <multiplier>\`. Chainable with other image commands, see \`h.help image\`.`

        case 'circle':
            return `Circles something random in red, complete with an arrow pointing at it. Attach an image and use \`h.circle\`. Put a number after it to change the circle size (0.25 to 5, default 1), e.g. \`h.circle 2\` for a circle twice as big. Chainable with other image commands, e.g. \`h.obl 2 circle\`. See \`h.help image\`.`

        case 'blueman':
            return `Posts a blue man.`;
        
        default:
            return `The prefix is \`h.\`. The full list of commands is viewable using \`h.commands\`. More info on the readme on github or by typing \`h.help <command name>\` for applicable commands. \nIf you were trying to get help for a command and got this instead, check your spelling.`;
    }
}

module.exports = { help };