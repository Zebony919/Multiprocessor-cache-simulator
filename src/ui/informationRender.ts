export function renderInformation(): void {
    const informationPage = document.getElementById('information-page');
    if (!informationPage) return;

    informationPage.hidden = false;
    informationPage.replaceChildren();

    const testElement = document.createElement('h1');
    testElement.textContent = "New information page rendered";

    informationPage.appendChild(testElement);
}