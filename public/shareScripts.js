document.addEventListener("DOMContentLoaded", () => {
  // file dropdown - get all file buttons
  const fileButtons = document.querySelectorAll(".file-button");
  const fileDropdowns = document.querySelectorAll(".file-dropdown-content");

  // Attach event listeners to all file buttons
  fileButtons.forEach((fileButton, index) => {
    fileButton.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Close all other file dropdowns
      fileDropdowns.forEach((dropdown, i) => {
        if (i !== index) {
          dropdown.classList.remove("fileShow");
        }
      });

      // Toggle the clicked dropdown
      fileDropdowns[index].classList.toggle("fileShow");
    });
  });

  // Close dropdown when clicking outside
  window.addEventListener("click", (event) => {
    if (fileDropdowns && !event.target.closest(".file-dropdown")) {
      fileDropdowns.forEach((dropdown) => {
        dropdown.classList.remove("fileShow");
      });
    }
  });
});
