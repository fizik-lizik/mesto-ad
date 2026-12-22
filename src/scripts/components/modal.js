let lastFocusedElement = null;

const handleEscape = (event) => {
  if (event.key === "Escape") {
    const openedPopup = document.querySelector(".popup_is-opened");
    if (openedPopup) {
      closeModalWindow(openedPopup);
    }
  }
};

export const openModalWindow = (popup) => {
  lastFocusedElement = document.activeElement;
  popup.classList.add("popup_is-opened");
  document.addEventListener("keydown", handleEscape);
  popup.querySelector(".popup__close").focus();
};

export const closeModalWindow = (popup) => {
  popup.classList.remove("popup_is-opened");
  document.removeEventListener("keydown", handleEscape);

  if (lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus();
  }
};

export const initModals = () => {
  document.querySelectorAll(".popup").forEach((popup) => {
    popup.querySelector(".popup__close").addEventListener("click", () => {
      closeModalWindow(popup);
    });

    popup.addEventListener("mousedown", (event) => {
      if (event.target === popup) {
        closeModalWindow(popup);
      }
    });
  });
};
