export function renderGames(): void {
    const gamesIntroText = `
        Alongside the main simulator, I have designed two game modes at the hopes of making the learning process 
        of cache protocols and how data interacts with caches more engaging and enjoyable. The first game mode tests 
        your understanding of how local reads and writes impact caches by making you write your own custom program 
        so that your cache matches the target cache (The same activity as the one at the bottom of the tutorial page).
        The second game mode tests your tracing skills by giving you a system that has ran some amount of a program, and you 
        must figure out how the system will look (States, Data values, tags) on the execution of the next instruction.
    `;

    const mainContainer = document.getElementById('main-container');
    const tutorialPage = document.getElementById('games-page');
    if (!mainContainer || !tutorialPage) return;

    tutorialPage.hidden = false;
    tutorialPage.replaceChildren();

    const gamesTitle = document.createElement('h1');
    gamesTitle.textContent = "Activities";

    const gamesIntro = document.createElement('p');
    gamesIntro.classList.add('games-intro');
    gamesIntro.textContent = gamesIntroText;

    tutorialPage.append(gamesTitle, gamesIntro);
}