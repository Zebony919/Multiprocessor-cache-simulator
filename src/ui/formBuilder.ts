import { memory, system } from '../main.ts';
import { SetAssociativeCache } from '../logic/cache.ts';
import { render } from './renders.ts';

function addTextFormField(parent: HTMLElement, labelText: string, inputText: string, name: string): HTMLInputElement {
    const wrapper = document.createElement("div");
    wrapper.style.width = "100%";
    wrapper.style.padding = "15px";
    
    const input = document.createElement("input");
    input.classList.add('bg-white');
    input.type = "text";
    input.textContent = inputText;
    input.name = name;
    input.style.borderRadius = "5px";

    const label = document.createElement("label");
    label.textContent = labelText;

    wrapper.append(label, input);
    parent.append(wrapper);

    return input;
}

function addSliderFormField(parent: HTMLElement, labelText: string, name: string, min: string, max: string): HTMLInputElement {
    const wrapper = document.createElement("div");
    wrapper.style.width = "100%";
    wrapper.style.padding = "15px";

    const input = document.createElement("input");
    input.classList.add('bg-white');
    input.type = "range";
    input.min = min;
    input.max = max;
    input.name = name;
    input.defaultValue = min;
    input.style.color = "black";

    const label = document.createElement("label");
    label.textContent = labelText + input.value;

    input.addEventListener('input', () => {
        label.textContent = labelText + input.value;
    });

    wrapper.append(label, input);
    parent.appendChild(wrapper);

    return input;
}

export let numCaches = 4;
const newCacheForm = document.getElementById("newCacheForm");
const formWrapperElement = document.getElementById("formWrapper");

if (!(newCacheForm instanceof HTMLElement)) {
    throw new Error("Missing #newCacheForm overlay");
}

if (!(formWrapperElement instanceof HTMLFormElement)) {
    throw new Error("Missing #formWrapper form");
}

const cancelButton = document.createElement("button");
cancelButton.classList.add('bg-red-500');
cancelButton.id = "cancelButton";
cancelButton.type = "button";
cancelButton.textContent = "Cancel";
cancelButton.style.margin = "10px";
cancelButton.style.padding = "10px";
cancelButton.style.cursor = "pointer";

const formWrapper = formWrapperElement;

const addCacheButton = document.getElementById("addCache");
addCacheButton?.addEventListener('click', () => {
    formWrapper.replaceChildren();
    formWrapper.classList.add('new-cache-dialog');
    
    const formHeader = document.createElement("h1");
    formHeader.textContent = "New Cache";
    formHeader.style.textAlign = "center";
    formWrapper.appendChild(formHeader);

    addTextFormField(formWrapper, "Cache Name: ", "something", "cacheName");
    addSliderFormField(formWrapper, "Num. Sets: ", "Num. Sets", "1", "10");
    addSliderFormField(formWrapper, "Num. Ways: ", "Num. Ways", "1", "10");
    addSliderFormField(formWrapper, "Blocksize: ", "Blocksize", "1", "10");

    const formButtonDiv = document.createElement("div");
    formButtonDiv.style.width = "100%";
    formButtonDiv.style.display = "flex";
    formButtonDiv.style.justifyContent = "center";

    formButtonDiv.appendChild(cancelButton);

    const submitButton = document.createElement("button");
    submitButton.classList.add('bg-green-900');
    submitButton.id = "submitButton";
    submitButton.type = "submit";
    submitButton.textContent = "Add New Cache";
    submitButton.style.margin = "10px";
    submitButton.style.padding = "10px";
    submitButton.style.cursor = "pointer";
    formButtonDiv.appendChild(submitButton);

    formWrapper.appendChild(formButtonDiv);
    newCacheForm.classList.add('is-open');
    render(null);
})

cancelButton.addEventListener('click', () => {
    newCacheForm.classList.remove('is-open');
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

