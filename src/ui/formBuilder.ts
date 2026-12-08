import { memory, systems } from '../main.ts';
import { SetAssociativeCache } from '../logic/cache.ts';
import { render } from './renders.ts';
import { resetSimulator } from './controls.ts';

function addSliderFormField(
    parent: HTMLElement,
    labelText: string,
    name: string,
    min: string,
    max: string,
    initialValue: number = Number(min)
): HTMLInputElement {
    const wrapper = document.createElement("div");
    wrapper.style.width = "100%";
    wrapper.style.padding = "15px";

    const input = document.createElement("input");
    input.classList.add('bg-white');
    input.type = "range";
    input.min = min;
    input.max = max;
    input.name = name;
    input.defaultValue = String(initialValue);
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
const formWrapperElement = document.getElementById("newCacheFormWrapper");
const editFormWrapperElement = document.getElementById("editCacheFormWrapper");

if (!(newCacheForm instanceof HTMLElement)) {
    throw new Error("Missing #newCacheForm overlay");
}

if (!(formWrapperElement instanceof HTMLFormElement)) {
    throw new Error("Missing #newCacheFormWrapper form");
}

if (!(editFormWrapperElement instanceof HTMLFormElement)) {
    throw new Error("Missing #editCacheFormWrapper form");
}

export function renderForm(title: string, submitText: string, cache?: SetAssociativeCache): void {
    const targetForm = cache ? editFormWrapper : formWrapper;
    const inactiveForm = cache ? formWrapper : editFormWrapper;
    inactiveForm.replaceChildren();
    inactiveForm.classList.remove('new-cache-dialog');
    targetForm.replaceChildren();
    targetForm.classList.add('new-cache-dialog');
    
    const formHeader = document.createElement("h1");
    formHeader.textContent = title;
    formHeader.style.textAlign = "center";
    targetForm.appendChild(formHeader);

    addSliderFormField(targetForm, "Num. Sets: ", "Num. Sets", "1", "10", cache?.numSets);
    addSliderFormField(targetForm, "Num. Ways: ", "Num. Ways", "1", "10", cache?.numWays);
    addSliderFormField(targetForm, "Blocksize: ", "Blocksize", "1", "10", cache?.blockSize);

    if (cache) {
        const cacheIdInput = document.createElement("input");
        cacheIdInput.type = "hidden";
        cacheIdInput.name = "cacheId";
        cacheIdInput.value = String(cache.cacheId);
        targetForm.appendChild(cacheIdInput);
    }

    const formButtonDiv = document.createElement("div");
    formButtonDiv.style.width = "100%";
    formButtonDiv.style.display = "flex";
    formButtonDiv.style.justifyContent = "center";

    formButtonDiv.appendChild(cancelButton);

    const submitButton = document.createElement("button");
    submitButton.classList.add('bg-green-900');
    submitButton.id = "submitButton";
    submitButton.type = "submit";
    submitButton.textContent = submitText;
    submitButton.style.margin = "10px";
    submitButton.style.padding = "10px";
    submitButton.style.cursor = "pointer";
    formButtonDiv.appendChild(submitButton);

    targetForm.appendChild(formButtonDiv);
    newCacheForm!.classList.add('is-open');
    render(null);
}

export function removeCache(id: number): void {
    if (!systems[0].fetchCache(id)) return;

    systems.forEach((system) => {
        system.removeCache(id);
    });
    numCaches--;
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
const editFormWrapper = editFormWrapperElement;

const addCacheButton = document.getElementById("addCache");
addCacheButton?.addEventListener('click', () => {
    renderForm("New Cache", "Add new cache");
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

    const newCache = new SetAssociativeCache(numCaches, memory, blocksize, numOfSets, numOfWays);
    
    systems.forEach((system) => {
        system.addCache(newCache);
    })
    numCaches++;

    newCacheForm.classList.remove('is-open');
    resetSimulator();
    render(null);
})

editFormWrapper.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();

    const formData = new FormData(editFormWrapper);
    const cacheIdValue = formData.get("cacheId");
    if (typeof cacheIdValue !== "string" || cacheIdValue.trim() === "") {
        throw new Error("Edit form is missing a cache ID");
    }

    const cacheId = Number(cacheIdValue);
    const numOfSets = Number(formData.get("Num. Sets"));
    const numOfWays = Number(formData.get("Num. Ways"));
    const blocksize = Number(formData.get("Blocksize"));

    systems.forEach((system) => {
        const cache = system.fetchCache(cacheId);
        if (!cache || cache.cacheId !== cacheId) {
            throw new RangeError(`Cache ${cacheId} does not exist`);
        }

        cache.reconfigure(blocksize, numOfSets, numOfWays);
    })

    newCacheForm.classList.remove('is-open');
    resetSimulator();
    render(null);
})