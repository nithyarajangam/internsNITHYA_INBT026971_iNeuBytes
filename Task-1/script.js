// Responsive mobile menu toggle
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});

// Close mobile menu when a link is clicked
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
  });
});

// Auto-select category when clicking "Enquire Now" on a product card
document.querySelectorAll(".enquire-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const productCategory = btn.getAttribute("data-product");
    document.getElementById("category").value = productCategory;
  });
});

// Client-side form validation
const enquiryForm = document.getElementById("enquiryForm");

enquiryForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("customerName").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const category = document.getElementById("category").value;
  const message = document.getElementById("message").value.trim();

  let isValid = true;

  // Clear previous messages
  document.getElementById("nameError").textContent = "";
  document.getElementById("emailError").textContent = "";
  document.getElementById("phoneError").textContent = "";
  document.getElementById("categoryError").textContent = "";
  document.getElementById("messageError").textContent = "";
  document.getElementById("successMsg").textContent = "";

  if (name.length < 3) {
    document.getElementById("nameError").textContent = "Please enter at least 3 characters.";
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    document.getElementById("emailError").textContent = "Please enter a valid email address.";
    isValid = false;
  }

  const phonePattern = /^[0-9]{10}$/;
  if (!phonePattern.test(phone)) {
    document.getElementById("phoneError").textContent = "Please enter a valid 10-digit phone number.";
    isValid = false;
  }

  if (category === "") {
    document.getElementById("categoryError").textContent = "Please select a product category.";
    isValid = false;
  }

  if (message.length < 10) {
    document.getElementById("messageError").textContent = "Message must be at least 10 characters.";
    isValid = false;
  }

  if (isValid) {
    document.getElementById("successMsg").textContent =
      `Thank you, ${name}! Your enquiry for ${category} has been submitted.`;
    enquiryForm.reset();
  }
});