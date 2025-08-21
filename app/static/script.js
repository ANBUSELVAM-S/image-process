const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const result = document.getElementById("result");
const labelEl = document.getElementById("label");
const confEl = document.getElementById("confidence");
const stepsEl = document.getElementById("steps");
const preview = document.getElementById("preview");

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.src = e.target.result;
    preview.innerHTML = "";
    preview.appendChild(img);
  };
  reader.readAsDataURL(file);
});

uploadBtn.addEventListener("click", async () => {
  const file = fileInput.files[0];
  if (!file) { alert("Please choose an image first."); return; }

  const formData = new FormData();
  formData.append("file", file);

  uploadBtn.disabled = true;
  uploadBtn.textContent = "Predicting...";

  try {
    const resp = await fetch("/predict", {
      method: "POST",
      body: formData
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.detail || "Server error");
    }
    const data = await resp.json();
    labelEl.textContent = data.label;
    confEl.textContent = (data.confidence * 100).toFixed(2) + "%";

    stepsEl.innerHTML = "";
    (data.steps || []).forEach(s => {
      const li = document.createElement("li");
      li.textContent = s;
      stepsEl.appendChild(li);
    });
    result.hidden = false;
  } catch (e) {
    alert("Prediction failed: " + e.message);
  } finally {
    uploadBtn.disabled = false;
    uploadBtn.textContent = "Predict";
  }
});
