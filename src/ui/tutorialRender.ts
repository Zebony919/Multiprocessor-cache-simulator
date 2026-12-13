export function renderTutorial(): void {
    const tutorialPage = document.getElementById('tutorial-page');
    if (!tutorialPage) return;

    tutorialPage.hidden = false;
    tutorialPage.replaceChildren();

    const testElement = document.createElement('h1');
    testElement.textContent = "New tutorial page rendered";

    tutorialPage.appendChild(testElement);
}