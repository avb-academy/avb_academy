
import { prepareFrame } from "./frame-model.js";
import { renderFrame } from "./frame-renderer.js";

function initializeVisualizers() {
    document.querySelectorAll(".frame-visualizer").forEach(root => {
        try {
            const dataElement = root.querySelector(".visualizer-data");
            const data = JSON.parse(dataElement.textContent);

            const preparedFrame = prepareFrame(data);

            renderFrame(data, preparedFrame, root);
        } catch (error) {
            const errorElement = root.querySelector(".visualizer-error");

            errorElement.textContent = error.message;
            errorElement.hidden = false;
        }
    });
}

initializeVisualizers();
