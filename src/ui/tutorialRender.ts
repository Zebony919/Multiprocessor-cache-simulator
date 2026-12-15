const tutorialIntro = `
    The main goal of this simulation is to make it easier to learn coherence protocols, 
    more specifically MSI/MESI/MOSI/MOESI, and how caches talk to each other in real time 
    based on some program containing local reads and writes. This page will take you 
    through the main components and features of the simulation and how to use them.
`

export function renderTutorial(): void {
    const tutorialPage = document.getElementById('tutorial-page');
    if (!tutorialPage) return;

    tutorialPage.hidden = false;
    tutorialPage.replaceChildren();

    const title = document.createElement('h1');
    title.style.color = 'white';
    title.textContent = "Tutorial";

    const intro = document.createElement('p');
    intro.classList.add('tutorial-intro')
    intro.textContent = tutorialIntro;

    tutorialPage.append(title, intro);
}