let currentStep = 1;
let educationRecords = [];
let photoFile = null;
let signatureFile = null;
let documentFile = null;

document.addEventListener("DOMContentLoaded", function () {
  const step1Inputs = ["name", "age", "email", "phone"];
  step1Inputs.forEach((inputId) => {
    const input = document.getElementById(inputId);
    input.addEventListener("input", validateStep1Input);
    input.addEventListener("blur", validateStep1Input);
  });
  validateStep1();

  setupEducationEvents();
  updateEducationSummary();

  setupFileUploads();

  document
    .getElementById("acknowledge")
    .addEventListener("change", function () {
      const submitBtn = document.getElementById("submitBtn");
      submitBtn.disabled = !this.checked;
      if (this.checked) {
        this.classList.add("is-valid");
        this.classList.remove("is-invalid");
      } else {
        this.classList.add("is-invalid");
        this.classList.remove("is-valid");
      }
    });

  document
    .getElementById("next1Btn")
    .addEventListener("click", () => nextStep(1));
  document
    .getElementById("prev2Btn")
    .addEventListener("click", () => prevStep(2));
  document
    .getElementById("next2Btn")
    .addEventListener("click", () => nextStep(2));
  document
    .getElementById("prev3Btn")
    .addEventListener("click", () => prevStep(3));
  document
    .getElementById("next3Btn")
    .addEventListener("click", () => nextStep(3));
  document
    .getElementById("prev4Btn")
    .addEventListener("click", () => prevStep(4));
  document
    .getElementById("addEducationBtn")
    .addEventListener("click", addEducation);
  document.getElementById("submitBtn").addEventListener("click", submitForm);

  updateProgress();
});

function validateStep1Input(e) {
  const input = e.target;
  let isValid = true;
  input.classList.remove("is-invalid", "is-valid");

  if (input.required && !input.value.trim()) {
    isValid = false;
  } else if (
    input.type === "email" &&
    input.value &&
    !isValidEmail(input.value)
  ) {
    isValid = false;
  } else if (
    input.id === "age" &&
    input.value &&
    (parseInt(input.value) < 16 || parseInt(input.value) > 100)
  ) {
    isValid = false;
  } else if (
    input.id === "phone" &&
    input.value &&
    !/^\d{10,}$/.test(input.value.replace(/\D/g, ""))
  ) {
    isValid = false; 
  }

  if (isValid) {
    input.classList.add("is-valid");
  } else {
    input.classList.add("is-invalid");
  }

  validateStep1();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateStep1() {
  const step1Inputs = ["name", "age", "email", "phone"];
  const allValid = step1Inputs.every((id) => {
    const input = document.getElementById(id);
    return input.value.trim() && !input.classList.contains("is-invalid");
  });
  document.getElementById("next1Btn").disabled = !allValid;
}

function setupEducationEvents() {
  document.addEventListener("click", function (e) {
    if (e.target.classList.contains("remove-education")) {
      const row = e.target.closest(".education-row");
      if (document.querySelectorAll(".education-row").length > 1) {
        row.remove();
        updateEducationSummary();
      } else {
        alert("At least one education record is required.");
      }
    }
  });

  const initialInputs = document.querySelectorAll(
    "#step2 .education-row input"
  );
  initialInputs.forEach((input) => {
    input.addEventListener("input", updateEducationSummary);
  });
}

function addEducation() {
  const container = document.getElementById("educationContainer");
  const newRow = document.createElement("div");
  newRow.className = "education-row mb-3";
  newRow.innerHTML = `
                <div class="row">
                    <div class="row mb-3">
                <div class="col-12">
                    <label class="form-label">School <span class="text-danger">*</span></label>
                    <input type="text" class="form-control school" placeholder="e.g., High School XYZ" required>
                </div>
            </div>
            <div class="row mb-3">
                <div class="col-12">
                    <label class="form-label">Degree <span class="text-danger">*</span></label>
                    <input type="text" class="form-control degree" placeholder="e.g., High School Diploma" required>
                </div>
            </div>
            <div class="row mb-3">
                <div class="col-md-8">
                    <label class="form-label">Year <span class="text-danger">*</span></label>
                    <input type="number" class="form-control year" placeholder="e.g., 2020" required>
                </div>
                <div class="col-md-4 d-flex align-items-end">
                    <button type="button" class="btn btn-danger btn-sm remove-education w-100">Remove</button>
                </div>
            </div>
                </div>
            `;
  container.appendChild(newRow);

  newRow.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", updateEducationSummary);
  });
}

function updateEducationSummary() {
  const rows = document.querySelectorAll(".education-row");
  educationRecords = [];
  let summaryHtml =
    '<h5 class="text-primary">Summary of Added Records:</h5><ul class="list-unstyled">';
  let hasValidRecords = false;

  rows.forEach((row) => {
    const school = row.querySelector(".school").value.trim();
    const degree = row.querySelector(".degree").value.trim();
    const year = row.querySelector(".year").value.trim();

    if (school && degree && year) {
      educationRecords.push({ school, degree, year });
      summaryHtml += `<li class="bg-light p-2 rounded mb-1"><strong>${school}</strong> - ${degree} (${year})</li>`;
      hasValidRecords = true;
    }
  });

  if (!hasValidRecords) {
    summaryHtml =
      '<p class="text-muted">No complete records added yet. Fill in the details above.</p>';
  } else {
    summaryHtml += "</ul>";
  }

  document.getElementById("educationSummary").innerHTML = summaryHtml;
  document.getElementById("next2Btn").disabled = !hasValidRecords;
}

function setupFileUploads() {
  document
    .getElementById("photo")
    .addEventListener("change", handlePhotoUpload);
  document
    .getElementById("signature")
    .addEventListener("change", handleSignatureUpload);
  document
    .getElementById("document")
    .addEventListener("change", handleDocumentUpload);
}

function handlePhotoUpload(e) {
  const file = e.target.files[0];
  if (file && (file.type === "image/jpeg" || file.type === "image/png")) {
    photoFile = file;
    const reader = new FileReader();
    reader.onload = function (event) {
      const preview = document.getElementById("photoPreview");
      preview.src = event.target.result;
      preview.classList.remove("d-none");
    };
    reader.readAsDataURL(file);
    e.target.classList.remove("is-invalid");
    e.target.classList.add("is-valid");
  } else {
    alert("Please select a valid JPG or PNG file.");
    e.target.value = "";
    e.target.classList.add("is-invalid");
    photoFile = null;
  }
  validateStep3();
}

function handleSignatureUpload(e) {
  const file = e.target.files[0];
  if (file && (file.type === "image/jpeg" || file.type === "image/png")) {
    signatureFile = file;
    const reader = new FileReader();
    reader.onload = function (event) {
      const preview = document.getElementById("signaturePreview");
      preview.src = event.target.result;
      preview.classList.remove("d-none");
    };
    reader.readAsDataURL(file);
    e.target.classList.remove("is-invalid");
    e.target.classList.add("is-valid");
  } else {
    alert("Please select a valid JPG or PNG file.");
    e.target.value = "";
    e.target.classList.add("is-invalid");
    signatureFile = null;
  }
  validateStep3();
}

function handleDocumentUpload(e) {
  const file = e.target.files[0];
  if (file && file.type === "application/pdf") {
    documentFile = file;
    document.getElementById(
      "documentName"
    ).textContent = `Selected: ${file.name}`;
    document.getElementById("documentName").classList.remove("text-danger");
    document.getElementById("documentName").classList.add("text-success");
    e.target.classList.remove("is-invalid");
    e.target.classList.add("is-valid");
  } else {
    alert("Please select a valid PDF file.");
    e.target.value = "";
    document.getElementById("documentName").textContent = "No file selected.";
    document.getElementById("documentName").classList.add("text-danger");
    documentFile = null;
    e.target.classList.add("is-invalid");
  }
  validateStep3();
}

function validateStep3() {
  const allUploaded = photoFile && signatureFile && documentFile;
  document.getElementById("next3Btn").disabled = !allUploaded;
}

function nextStep(stepNum) {
  let isValid = false;

  switch (stepNum) {
    case 1:
      isValid = !document.getElementById("next1Btn").disabled;
      break;
    case 2:
      isValid = educationRecords.length > 0;
      break;
    case 3:
      isValid = !document.getElementById("next3Btn").disabled;
      generatePreview();
      break;
  }

  if (!isValid) {
    if (stepNum === 1) alert("Please fill and validate all basic information.");
    if (stepNum === 2)
      alert("Please add at least one complete education record.");
    if (stepNum === 3) alert("Please upload all required documents.");
    return;
  }

  document.getElementById(`step${currentStep}`).classList.remove("active");
  currentStep = stepNum + 1;
  document.getElementById(`step${currentStep}`).classList.add("active");
  updateProgress();
}

function prevStep(stepNum) {
  document.getElementById(`step${currentStep}`).classList.remove("active");
  currentStep = stepNum - 1;
  document.getElementById(`step${currentStep}`).classList.add("active");
  updateProgress();
}

function updateProgress() {
  const progressPercent = (currentStep / 4) * 100;
  document.querySelector(".progress-bar").style.width = `${progressPercent}%`;

  document.querySelectorAll(".step-item").forEach((item, index) => {
    if (index + 1 < currentStep) {
      item.classList.add("completed");
      item.classList.remove("active");
    } else if (index + 1 === currentStep) {
      item.classList.add("active");
      item.classList.remove("completed");
    } else {
      item.classList.remove("active", "completed");
    }
  });
}

function generatePreview() {
  const name = document.getElementById("name").value;
  const age = document.getElementById("age").value;
  const email = document.getElementById("email").value;
  const phone = document.getElementById("phone").value;

  let previewHtml = `
                <div class="row">
                    <div class="col-md-6">
                        <h5 class="text-primary mb-3">Basic Information</h5>
                        <p><strong>Full Name:</strong> ${name}</p>
                        <p><strong>Age:</strong> ${age}</p>
                        <p><strong>Email:</strong> ${email}</p>
                        <p><strong>Phone:</strong> ${phone}</p>
                    </div>
                    <div class="col-md-6">
                        <h5 class="text-primary mb-3">Education Details</h5>
                        <ul class="list-unstyled">
            `;

  educationRecords.forEach((rec) => {
    previewHtml += `<li class="bg-light p-2 rounded mb-1"><strong>${rec.school}</strong> - ${rec.degree} (${rec.year})</li>`;
  });

  previewHtml += `
                        </ul>
                    </div>
                </div>
                <hr>
                <h5 class="text-primary mb-3">Uploaded Documents</h5>
                <div class="row">
                    <div class="col-md-4">
                        <strong>Photo:</strong><br>
                        <img src="${
                          document.getElementById("photoPreview").src
                        }" class="img-thumbnail d-block" style="max-width: 100px; max-height: 100px;">
                    </div>
                    <div class="col-md-4">
                        <strong>Signature:</strong><br>
                        <img src="${
                          document.getElementById("signaturePreview").src
                        }" class="img-thumbnail d-block" style="max-width: 100px; max-height: 100px;">
                    </div>
                    <div class="col-md-4">
                        <strong>Document:</strong><br>
                        <span class="badge bg-success">${
                          documentFile ? documentFile.name : "Not uploaded"
                        }</span>
                    </div>
                </div>
            `;

  document.getElementById("previewContent").innerHTML = previewHtml;
}

async function submitForm() {
  if (!document.getElementById("acknowledge").checked) {
    alert("Please acknowledge the statement.");
    return;
  }

  const submitBtn = document.getElementById("submitBtn");
  const originalText = submitBtn.textContent;
  submitBtn.textContent = "Generating PDF...";
  submitBtn.disabled = true;

  try {
    await generatePDF();
    alert("Form submitted successfully! PDF downloaded.");
  } catch (error) {
    alert("Error generating PDF: " + error.message);
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

async function generatePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let yPos = 20;

  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("Student Application Form", 20, yPos);
  yPos += 15;

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  const name = document.getElementById("name").value;
  const age = document.getElementById("age").value;
  const email = document.getElementById("email").value;
  const phone = document.getElementById("phone").value;

  doc.text("Basic Information:", 20, yPos);
  yPos += 7;
  doc.text(`Full Name: ${name}`, 20, yPos);
  yPos += 7;
  doc.text(`Age: ${age}`, 20, yPos);
  yPos += 7;
  doc.text(`Email: ${email}`, 20, yPos);
  yPos += 7;
  doc.text(`Phone: ${phone}`, 20, yPos);
  yPos += 15;

  doc.text("Education Details:", 20, yPos);
  yPos += 7;
  educationRecords.forEach((rec) => {
    doc.text(`${rec.school} - ${rec.degree} (${rec.year})`, 20, yPos);
    yPos += 7;
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
  });
  yPos += 10;

  doc.text("Uploaded Documents:", 20, yPos);
  yPos += 7;

  if (photoFile) {
    const photoData = await fileToDataURL(photoFile);
    doc.addImage(photoData, "PNG", 20, yPos, 40, 40);
    doc.text("Photo", 20, yPos + 45);
    yPos += 50;
  }

  if (signatureFile) {
    const sigData = await fileToDataURL(signatureFile);
    const sigX = photoFile ? 70 : 20;
    doc.addImage(sigData, "PNG", sigX, yPos - 50, 40, 40);
    doc.text("Signature", sigX, yPos - 5);
    if (!photoFile) yPos += 50;
  }

  yPos += 10;
  doc.text(
    `Document: ${documentFile ? documentFile.name : "Not uploaded"}`,
    20,
    yPos
  );

  yPos += 20;
  doc.text("Acknowledgment: I confirm all information is true.", 20, yPos);

  doc.save("student-application.pdf");
}

function fileToDataURL(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}
