const gameState = {

    inning: 1,

    half: "top",

    battingTeam: 1,

    outs: 0,

    strikes: 0,

    balls: 0,

    currentBatter: {
        team1: 1,
        team2: 1
    },

    score: {
        team1: 0,
        team2: 0
    },

    inningScores: {
        team1: [0,0,0,0,0,0,0,0,0],
        team2: [0,0,0,0,0,0,0,0,0]
    },

    bases: {
        first: null,
        second: null,
        third: null
    },

    teamNames: {
        team1: "Team 1",
        team2: "Team 2"
    },

    awaitingSecondRoll: false,

    primaryResult: null
};

const setupScreen =
    document.getElementById("setup-screen");

const gameScreen =
    document.getElementById("game-screen");

const startBtn =
    document.getElementById("startGameBtn");

const rollBtn =
    document.getElementById("rollBtn");

const secondRollBtn =
    document.getElementById("secondRollBtn");

const diceValue =
    document.getElementById("diceValue");

const inningDisplay =
    document.getElementById("inningDisplay");

const ballsCount =
    document.getElementById("ballsCount");

const strikesCount =
    document.getElementById("strikesCount");

const outsCount =
    document.getElementById("outsCount");

const currentBatterDisplay =
    document.getElementById("currentBatter");

const playLog =
    document.getElementById("playLog");

startBtn.addEventListener(
    "click",
    startGame
);

function startGame(){

    const team1 =
        document.getElementById("team1Name")
        .value.trim();

    const team2 =
        document.getElementById("team2Name")
        .value.trim();

    if(!team1 || !team2){

        alert(
            "Please enter both team names."
        );

        return;
    }

    gameState.teamNames.team1 =
        team1;

    gameState.teamNames.team2 =
        team2;

    document.getElementById(
        "scoreTeam1Name"
    ).textContent = team1;

    document.getElementById(
        "scoreTeam2Name"
    ).textContent = team2;

    setupScreen.style.display =
        "none";

    gameScreen.style.display =
        "block";
    
    logPlay(
    "⚾ Play Ball!"
);

logPlay(
    `${gameState.teamNames.team1} batting first`
);

    updateDisplay();

    logPlay(
        `${team1} vs ${team2} begins!`
    );
    updateBases();
}

function rollDice(){

    return Math.floor(
        Math.random() * 6
    ) + 1;
}

function logPlay(message){

    const div =
        document.createElement("div");

    const time =
        new Date()
        .toLocaleTimeString();

    div.textContent =
        `[${time}] ${message}`;

    playLog.prepend(div);
}
function updateDisplay(){

    ballsCount.textContent =
        gameState.balls;

    strikesCount.textContent =
        gameState.strikes;

    outsCount.textContent =
        gameState.outs;

    inningDisplay.textContent =
        `${gameState.half.toUpperCase()} ${gameState.inning}`;

    const batter =
        gameState.battingTeam === 1
        ? gameState.currentBatter.team1
        : gameState.currentBatter.team2;

    currentBatterDisplay.textContent =
        "#" + batter;
}
rollBtn.addEventListener(
    "click",
    handleRoll
);

secondRollBtn.style.display =
    "none";
function handleRoll(){

    if(gameState.awaitingSecondRoll){
        return;
    }

    const roll = rollDice();

    diceValue.textContent = roll;

    switch(roll){

        case 1:
            handleStrike();
            break;

        case 2:
            prepareSecondRoll(
                "GROUND_BALL"
            );
            break;

        case 3:
            prepareSecondRoll(
                "FLY_BALL"
            );
            break;

        case 4:
            handleFoul();
            break;

        case 5:
            handleBall();
            break;

        case 6:
            prepareSecondRoll(
                "HIT"
            );
            break;
    }

    updateDisplay();
}

function prepareSecondRoll(type){

    gameState.awaitingSecondRoll =
        true;

    gameState.primaryResult =
        type;

    secondRollBtn.style.display =
        "inline-block";

    logPlay(
        `${type.replaceAll("_"," ")} - Roll again!`
    );
}

secondRollBtn.addEventListener(
    "click",
    resolveSecondRoll
);

function resolveSecondRoll(){

    const roll = rollDice();

    diceValue.textContent = roll;

    secondRollBtn.style.display =
        "none";

    gameState.awaitingSecondRoll =
        false;

    if(
        gameState.primaryResult ===
        "GROUND_BALL"
    ){
        resolveGroundBall(roll);
    }

    else if(
        gameState.primaryResult ===
        "FLY_BALL"
    ){
        resolveFlyBall(roll);
    }

    else if(
        gameState.primaryResult ===
        "HIT"
    ){
        resolveHit(roll);
    }

    gameState.primaryResult =
        null;

    updateDisplay();
}

function handleStrike(){

    gameState.strikes++;

    logPlay(
        "Strike!"
    );

    if(
        gameState.strikes >= 3
    ){

        logPlay(
            "Strikeout!"
        );

        registerOut();
    }
}

function handleBall(){

    gameState.balls++;

    logPlay(
        "Ball!"
    );

    if(
        gameState.balls >= 4
    ){

        logPlay(
            "Walk!"
        );

        walkBatter();
    }
}

function handleFoul(){

    logPlay(
        "Foul Ball"
    );

    if(
        gameState.strikes < 2
    ){
        gameState.strikes++;
    }
}

function nextBatter(){

    if(
        gameState.battingTeam === 1
    ){

        gameState.currentBatter.team1++;

        if(
            gameState.currentBatter.team1 > 9
        ){
            gameState.currentBatter.team1 = 1;
        }
    }

    else{

        gameState.currentBatter.team2++;

        if(
            gameState.currentBatter.team2 > 9
        ){
            gameState.currentBatter.team2 = 1;
        }
    }

    gameState.balls = 0;
    gameState.strikes = 0;
}

function registerOut(){

    gameState.outs++;

    nextBatter();

    if(
        gameState.outs >= 3
    ){
        endHalfInning();
    }

    updateDisplay();
}

function getCurrentBatter(){

    return gameState.battingTeam === 1
        ? gameState.currentBatter.team1
        : gameState.currentBatter.team2;
}

function updateBases(){

    const first = gameState.bases.first;
    const second = gameState.bases.second;
    const third = gameState.bases.third;

    // Diamond bases

    document.getElementById(
        "runnerFirst"
    ).textContent =
        first === null
        ? "Empty"
        : "#" + first;

    document.getElementById(
        "runnerSecond"
    ).textContent =
        second === null
        ? "Empty"
        : "#" + second;

    document.getElementById(
        "runnerThird"
    ).textContent =
        third === null
        ? "Empty"
        : "#" + third;

    // Runner panel

    document.getElementById(
        "runner1B"
    ).textContent =
        first === null
        ? "1B : Empty"
        : `1B : Batter #${first}`;

    document.getElementById(
        "runner2B"
    ).textContent =
        second === null
        ? "2B : Empty"
        : `2B : Batter #${second}`;

    document.getElementById(
        "runner3B"
    ).textContent =
        third === null
        ? "3B : Empty"
        : `3B : Batter #${third}`;
}

function scoreRun(){

    if(gameState.battingTeam === 1){

        gameState.score.team1++;

        gameState.inningScores.team1[
            gameState.inning - 1
        ]++;
    }

    else{

        gameState.score.team2++;

        gameState.inningScores.team2[
            gameState.inning - 1
        ]++;
    }

    updateScoreboard();
}

function updateScoreboard(){

    document.getElementById(
        "team1Runs"
    ).textContent =
        gameState.score.team1;

    document.getElementById(
        "team2Runs"
    ).textContent =
        gameState.score.team2;

    for(let i = 0; i < 9; i++){

        document.getElementById(
            `t1i${i+1}`
        ).textContent =
            gameState.inningScores.team1[i];

        document.getElementById(
            `t2i${i+1}`
        ).textContent =
            gameState.inningScores.team2[i];
    }
}

function walkBatter(){

    const batter =
        getCurrentBatter();

    if(
        gameState.bases.first &&
        gameState.bases.second &&
        gameState.bases.third
    ){

        scoreRun();

        gameState.bases.third =
            gameState.bases.second;

        gameState.bases.second =
            gameState.bases.first;

        gameState.bases.first =
            batter;
    }

    else{

        if(
            gameState.bases.second &&
            gameState.bases.first
        ){
            gameState.bases.third =
                gameState.bases.second;
        }

        if(gameState.bases.first){
            gameState.bases.second =
                gameState.bases.first;
        }

        gameState.bases.first =
            batter;
    }

    logPlay(
    `Batter #${batter} walks`
);

    nextBatter();
    updateBases();
    updateDisplay();
}

function advanceRunners(bases){

    const batter =
        getCurrentBatter();

    let runners = [];

    if(gameState.bases.third !== null){
        runners.push({
            batter: gameState.bases.third,
            base: 3
        });
    }

    if(gameState.bases.second !== null){
        runners.push({
            batter: gameState.bases.second,
            base: 2
        });
    }

    if(gameState.bases.first !== null){
        runners.push({
            batter: gameState.bases.first,
            base: 1
        });
    }

    gameState.bases.first = null;
    gameState.bases.second = null;
    gameState.bases.third = null;

    runners.forEach(runner => {

        const newBase =
            runner.base + bases;

        if(newBase >= 4){

            scoreRun();
        }

        else if(newBase === 3){

            gameState.bases.third =
                runner.batter;
        }

        else if(newBase === 2){

            gameState.bases.second =
                runner.batter;
        }

        else{

            gameState.bases.first =
                runner.batter;
        }
    });

    if(bases === 1){

        gameState.bases.first =
            batter;
    }

    else if(bases === 2){

        gameState.bases.second =
            batter;
    }

    else if(bases === 3){

        gameState.bases.third =
            batter;
    }

    nextBatter();
    updateBases();

    updateDisplay();
}

function homeRun(){

    let runs = 1;

    if(gameState.bases.first !== null){
        runs++;
    }

    if(gameState.bases.second !== null){
        runs++;
    }

    if(gameState.bases.third !== null){
        runs++;
    }

    for(let i = 0; i < runs; i++){
        scoreRun();
    }

    gameState.bases.first = null;
    gameState.bases.second = null;
    gameState.bases.third = null;

   logPlay(
    `💥 HOME RUN! ${runs} run(s) scored!`
);

    nextBatter();
    updateBases();
    updateDisplay();
}

function resolveGroundBall(roll){

    if(roll <= 2){

        logPlay(
            "Ground Out!"
        );

        registerOut();
    }

    else if(roll <= 4){

        logPlay(
            "Fielder's Choice!"
        );

        registerOut();
    }

    else if(roll === 5){

        logPlay(
            "Single!"
        );

        advanceRunners(1);
    }

    else{

        logPlay(
            "Error!"
        );

        advanceRunners(1);
    }
}

function resolveFlyBall(roll){

    if(roll <= 3){

        logPlay(
            "Caught!"
        );

        registerOut();
    }

    else if(roll === 4){

        logPlay(
            "Sacrifice Fly!"
        );

        if(gameState.bases.third){

            scoreRun();

            gameState.bases.third =
                null;
        }

        registerOut();
    }

    else if(roll === 5){

        logPlay(
            "Single!"
        );

        advanceRunners(1);
    }

    else{

        logPlay(
            "Double!"
        );

        advanceRunners(2);
    }
}

function resolveHit(roll){

    switch(roll){

        case 1:

            logPlay(
                "Catch Out!"
            );

            registerOut();
            break;

        case 2:

            logPlay(
                "Run Out!"
            );

            registerOut();
            break;

        case 3:

          logPlay(
    "✅ Single!"
);

            advanceRunners(1);
            break;

        case 4:

          logPlay(
    "⚡ Double!"
);

            advanceRunners(2);
            break;

        case 5:

           logPlay(
    "🔥 Triple!"
);

            advanceRunners(3);
            break;

        case 6:

            homeRun();
            break;
    }
}

function endHalfInning(){

    logPlay(
        "3 Outs! Side Retired."
    );

    gameState.outs = 0;
    gameState.balls = 0;
    gameState.strikes = 0;

    gameState.bases.first = null;
    gameState.bases.second = null;
    gameState.bases.third = null;

    if(gameState.half === "top"){

        gameState.half = "bottom";
        gameState.battingTeam = 2;

        logPlay(
            `${gameState.teamNames.team2} batting`
        );
    }

    else{

        gameState.half = "top";
        gameState.battingTeam = 1;

        gameState.inning++;

        logPlay(
            `Inning ${gameState.inning}`
        );
    }

    updateDisplay();

    checkGameEnd();
}

function checkGameEnd(){

    if(gameState.inning <= 9){
        return;
    }

    if(
        gameState.score.team1 !==
        gameState.score.team2
    ){

        endGame();
    }
}

function endGame(){

    rollBtn.disabled = true;

    secondRollBtn.disabled = true;

    const modal =
        document.getElementById(
            "gameOverModal"
        );

    const winnerText =
        document.getElementById(
            "winnerText"
        );

    const finalScore =
        document.getElementById(
            "finalScore"
        );

    let winner;

    if(
        gameState.score.team1 >
        gameState.score.team2
    ){

        winner =
            gameState.teamNames.team1;
    }

    else{

        winner =
            gameState.teamNames.team2;
    }

    winnerText.textContent =
        `🏆 ${winner} Wins! 🏆`;

    finalScore.textContent =
        `${gameState.score.team1} - ${gameState.score.team2}`;

    modal.style.display =
        "flex";
}

updateDisplay();
updateScoreboard();
updateBases();