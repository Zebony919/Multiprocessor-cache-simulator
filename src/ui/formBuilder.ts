import { memory, system } from '../main.ts';
import { SetAssociativeCache } from '../logic/cache.ts';
import { render } from './renders.ts';
import { addSliderFormField } from './controls.ts';

export let numCaches = 4;
const newCacheForm = document.getElementById("newCacheForm");
const formWrapperElement = document.getElementById("formWrapper");

if (!(newCacheForm instanceof HTMLElement)) {
    throw new Error("Missing #newCacheForm overlay");
}

if (!(formWrapperElement instanceof HTMLFormElement)) {
    throw new Error("Missing #formWrapper form");
}

const formWrapper = formWrapperElement;

const addCacheButton = document.getElementById("addCache");
addCacheButton?.addEventListener('click', () => {
    formWrapper.replaceChildren();
    formWrapper.classList.add('new-cache-dialog');
    
    const formHeader = document.createElement("h1");
    formHeader.textContent = "New Cache";
    formWrapper.appendChild(formHeader);

    addSliderFormField(formWrapper, "Num. Sets: ", "Num. Sets", "0", "10");
    addSliderFormField(formWrapper, "Num. Ways: ", "Num. Ways", "0", "10");
    addSliderFormField(formWrapper, "Blocksize: ", "Blocksize", "0", "10");

    const submitButton = document.createElement("button");
    submitButton.classList.add('bg-green-900');
    submitButton.type = "submit";
    submitButton.textContent = "Add New Cache";
    formWrapper.appendChild(submitButton);

    newCacheForm.classList.add('is-open');
    render(null);
})

formWrapper.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();

    const formData = new FormData(formWrapper);
    const numOfSets = Number(formData.get("Num. Sets"));
    const numOfWays = Number(formData.get("Num. Ways"));
    const blocksize = Number(formData.get("Blocksize"));

    const newCache = new SetAssociativeCache(++numCaches, memory, blocksize, numOfSets, numOfWays);
    system.addCache(newCache);
    newCacheForm.classList.remove('is-open');
    render(null);
})