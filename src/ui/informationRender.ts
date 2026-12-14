export function renderInformation(): void {
    const informationPage = document.getElementById('information-page');
    if (!informationPage) return;

    informationPage.hidden = false;
    informationPage.replaceChildren();

    const testElement = document.createElement('h1');
    testElement.style.color = 'white';
    testElement.textContent = "Information";

    informationPage.appendChild(testElement);
}