document.addEventListener("DOMContentLoaded", () => {
  // folder dropdown
  const folderButtons = document.querySelectorAll(".more-button");
  const folderDropdowns = document.querySelectorAll(".dropdown-content");

  // file dropdown - get all file buttons
  const fileButtons = document.querySelectorAll(".file-button");
  const fileDropdowns = document.querySelectorAll(".file-dropdown-content");

  // file/folder creation dropdown
  const newButton = document.querySelector(".newBtn");
  const newDropdown = document.querySelector(".new-dropdown-content");

  // file upload elements for auto upload feature
  const uploadTrigger = document.getElementById("upload-trigger");
  const fileInput = document.getElementById("file-input");

  // modal elements for folder creation
  var modal = document.getElementById("myModal");
  var btn = document.getElementById("createFolderBtn");
  var span = document.getElementsByClassName("close")[0];

  // modal for folder name update
  var updateFolderBtns = document.getElementsByClassName("updateFolderBtn");
  var updateFolderSpans = document.getElementsByClassName("folderClose");
  var folderModals = document.querySelectorAll("#update-folder-modal");

  // modal for file name update
  var updateFileBtns = document.getElementsByClassName("updateFileBtn");
  var updateFileSpans = document.getElementsByClassName("fileClose");
  var fileModals = document.querySelectorAll("#update-file-modal");

  // modal for file move
  var moveFileBtns = document.getElementsByClassName("moveFileBtn");
  var moveFileCloses = document.getElementsByClassName("moveFileClose");
  var moveFileModals = document.querySelectorAll("#move-file-modal");

  // modal for folder share
  var shareFolderBtns = document.getElementsByClassName("share-modal-btn");
  var shareFolderCloses = document.getElementsByClassName("shareClose");
  var shareFolderModals = document.querySelectorAll("#share-folder-modal");

  // Click button to open file picker
  uploadTrigger.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    newDropdown.classList.remove("newShow");

    // Small delay to ensure dropdown closes before file picker opens
    setTimeout(() => {
      fileInput.click();
    }, 10);
  });

  // Auto-upload when files are selected
  fileInput.addEventListener("change", (e) => {
    const files = e.target.files;

    if (files.length === 0) return;

    const formData = new FormData();
    for (let file of files) {
      formData.append("files", file);
    }

    // Get current folder ID from page data attribute
    const currentFolderId = document.body.dataset.currentFolderId;
    if (currentFolderId && currentFolderId !== "null") {
      formData.append("folderId", currentFolderId);
    }

    fetch("/upload", {
      method: "POST",
      body: formData,
    }).then(() => {
      window.location.reload();
    });
  });

  // Attach event listeners to all folder buttons
  folderButtons.forEach((folderButton, index) => {
    folderButton.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Close all other folder dropdowns
      folderDropdowns.forEach((folderDropdown, i) => {
        if (i !== index) {
          folderDropdown.classList.remove("show");
        }
      });

      // Toggle the clicked dropdown
      folderDropdowns[index].classList.toggle("show");
    });
  });

  if (newButton && newDropdown) {
    newButton.addEventListener("click", (e) => {
      e.stopPropagation();
      newDropdown.classList.toggle("newShow");
    });
  }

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
    if (folderDropdowns && !event.target.closest(".dropdown")) {
      folderDropdowns.forEach((folderDropdown) => {
        folderDropdown.classList.remove("show");
      });
    }
    if (newDropdown && !event.target.closest(".newDropdown")) {
      newDropdown.classList.remove("newShow");
    }
    if (fileDropdowns && !event.target.closest(".file-dropdown")) {
      fileDropdowns.forEach((dropdown) => {
        dropdown.classList.remove("fileShow");
      });
    }
  });

  // When the user clicks on the button, open the modal
  btn.onclick = function (e) {
    e.preventDefault();
    e.stopPropagation();
    newDropdown.classList.remove("newShow"); // Close dropdown

    // Set current folder ID in hidden input
    const currentFolderId = document.body.dataset.currentFolderId;
    const parentIdInput = document.getElementById("parentId");
    if (parentIdInput && currentFolderId && currentFolderId !== "null") {
      parentIdInput.value = currentFolderId;
    }

    modal.style.display = "block";
  };

  // When the user clicks on <span> (x), close the modal
  span.onclick = function (e) {
    e.preventDefault();
    e.stopPropagation();
    modal.style.display = "none";
  };

  // When the user clicks anywhere outside of the modal, close it
  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  });

  // When the user clicks on the button, open the modal
  Array.from(updateFolderBtns).forEach((btn, index) => {
    btn.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();

      // Get the corresponding modal by index
      const folderModal = folderModals[index];
      if (folderModal) {
        folderModal.style.display = "block";
      }
    };
  });

  // When the user clicks on <span> (x), close the modal
  Array.from(updateFolderSpans).forEach((span) => {
    span.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      const modal = span.closest(".modal");
      if (modal) {
        modal.style.display = "none";
      }
    };
  });

  // When the user clicks anywhere outside of the modal, close it
  folderModals.forEach((modal) => {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        modal.style.display = "none";
      }
    });
  });

  // When the user clicks on the button, open the modal
  Array.from(updateFileBtns).forEach((btn, index) => {
    btn.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();

      // Get the corresponding modal by index
      const fileModal = fileModals[index];
      if (fileModal) {
        fileModal.style.display = "block";
      }
    };
  });

  // When the user clicks on <span> (x), close the modal
  Array.from(updateFileSpans).forEach((span) => {
    span.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      const modal = span.closest(".file-modal");
      if (modal) {
        modal.style.display = "none";
      }
    };
  });

  // When the user clicks anywhere outside of the modal, close it
  fileModals.forEach((modal) => {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        modal.style.display = "none";
      }
    });
  });

  // Move file modal functionality
  Array.from(moveFileBtns).forEach((btn, index) => {
    btn.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();

      // Get the corresponding modal by index
      const moveModal = moveFileModals[index];
      if (moveModal) {
        moveModal.style.display = "block";
      }
    };
  });

  // Close move file modal
  Array.from(moveFileCloses).forEach((span) => {
    span.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      const modal = span.closest(".file-modal");
      if (modal) {
        modal.style.display = "none";
      }
    };
  });

  // When the user clicks anywhere outside of the move modal, close it
  moveFileModals.forEach((modal) => {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        modal.style.display = "none";
      }
    });
  });

  // Folder share modal functionality
  Array.from(shareFolderBtns).forEach((btn, index) => {
    btn.onclick = async function (e) {
      e.preventDefault();
      e.stopPropagation();

      // Close the dropdown first
      const dropdown = btn.closest(".dropdown-content");
      if (dropdown) {
        dropdown.classList.remove("show");
      }

      // Fetch the share link from the server
      const shareUrl = btn.getAttribute("href");

      try {
        const response = await fetch(shareUrl);
        const data = await response.json();

        // Get the corresponding modal and input field
        const shareModal = shareFolderModals[index];
        const shareLinkInput = shareModal.querySelector("#shareLinkInput");

        if (shareLinkInput && data.shareUrl) {
          shareLinkInput.value = data.shareUrl;
        }

        if (shareModal) {
          shareModal.style.display = "block";
        } else {
        }
      } catch (error) {
        console.error("Error fetching share link:", error);
      }
    };
  });

  // Close share folder modal
  Array.from(shareFolderCloses).forEach((span) => {
    span.onclick = function (e) {
      e.preventDefault();
      e.stopPropagation();
      const modal = span.closest(".share-modal");
      if (modal) {
        modal.style.display = "none";
      }
    };
  });

  // When the user clicks anywhere outside of the share modal, close it
  shareFolderModals.forEach((modal) => {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        modal.style.display = "none";
      }
    });
  });
});
