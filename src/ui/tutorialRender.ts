export function renderTutorial(): void {
    const mainContainer = document.getElementById('main-container');
    const tutorialPage = document.getElementById('tutorial-page');
    if (!mainContainer || !tutorialPage) return;

    tutorialPage.hidden = false;
    tutorialPage.replaceChildren();

    const testElement = document.createElement('h1');
    testElement.textContent = "New tutorial page rendered";

    tutorialPage.appendChild(testElement);
}