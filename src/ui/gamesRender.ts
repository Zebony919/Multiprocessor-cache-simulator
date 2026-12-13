export function renderGames(): void {
    const mainContainer = document.getElementById('main-container');
    const tutorialPage = document.getElementById('games-page');
    if (!mainContainer || !tutorialPage) return;

    tutorialPage.hidden = false;
    tutorialPage.replaceChildren();

    const testElement = document.createElement('h1');
    testElement.textContent = "New games page rendered";

    tutorialPage.appendChild(testElement);
}