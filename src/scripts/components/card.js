const cardTemplate = document.querySelector("#card-template");

export const createCard = (cardData, userId, handlers) => {
  const cardElement = cardTemplate.content
    .querySelector(".card")
    .cloneNode(true);
  const titleElement = cardElement.querySelector(".card__title");
  const imageElement = cardElement.querySelector(".card__image");
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(
    ".card__control-button_type_delete",
  );

  cardElement.dataset.cardId = cardData._id;
  titleElement.textContent = cardData.name;
  imageElement.src = cardData.link;
  imageElement.alt = cardData.name;
  imageElement.setAttribute(
    "aria-label",
    `Открыть фотографию: ${cardData.name}`,
  );
  likeButton.setAttribute("aria-label", `Нравится: ${cardData.name}`);

  updateCardLikeState(cardElement, cardData, userId);

  const openImage = () => {
    handlers.onImageClick(cardData);
  };

  imageElement.addEventListener("click", openImage);
  imageElement.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openImage();
    }
  });

  likeButton.addEventListener("click", () => {
    handlers.onLike(cardData._id, cardElement, likeButton);
  });

  if (cardData.owner._id !== userId) {
    deleteButton.remove();
  } else {
    deleteButton.addEventListener("click", () => {
      handlers.onDelete(cardData._id, cardElement, deleteButton);
    });
  }

  return cardElement;
};

export const updateCardLikeState = (cardElement, cardData, userId) => {
  const likes = Array.isArray(cardData.likes) ? cardData.likes : [];
  const isLiked = likes.some((like) => like._id === userId);
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCount = cardElement.querySelector(".card__like-count");

  likeButton.classList.toggle("card__like-button_is-active", isLiked);
  likeButton.setAttribute("aria-pressed", String(isLiked));
  likeButton.setAttribute(
    "aria-label",
    isLiked ? "Убрать отметку «Нравится»" : "Поставить отметку «Нравится»",
  );
  likeCount.textContent = String(likes.length);
};
