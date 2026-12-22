import {
  addCard,
  changeLikeCardStatus,
  deleteCard,
  getCardList,
  getUserInfo,
  setUserAvatar,
  setUserInfo,
} from "./components/api.js";
import {
  createCard,
  updateCardLikeState,
} from "./components/card.js";
import {
  closeModalWindow,
  initModals,
  openModalWindow,
} from "./components/modal.js";
import {
  clearValidation,
  enableValidation,
} from "./components/validation.js";

const profileName = document.querySelector(".profile__name");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");
const profileEditButton = document.querySelector(".profile__edit-button");
const avatarEditButton = document.querySelector(".profile__image");
const addCardButton = document.querySelector(".profile__add-button");
const logoButton = document.querySelector(".header__logo-button");
const appStatus = document.querySelector("#app-status");
const cardsList = document.querySelector(".places__list");

const profilePopup = document.querySelector(".popup_type_edit-profile");
const avatarPopup = document.querySelector(".popup_type_edit-avatar");
const cardPopup = document.querySelector(".popup_type_add-card");
const imagePopup = document.querySelector(".popup_type_image");
const statsPopup = document.querySelector(".popup_type_info");

const profileForm = document.forms.namedItem("profile-form");
const avatarForm = document.forms.namedItem("avatar-form");
const cardForm = document.forms.namedItem("card-form");

const profileNameInput = profileForm.elements.namedItem("name");
const profileDescriptionInput = profileForm.elements.namedItem("about");
const avatarUrlInput = avatarForm.elements.namedItem("avatar");
const cardNameInput = cardForm.elements.namedItem("name");
const cardLinkInput = cardForm.elements.namedItem("link");

const imagePopupImage = imagePopup.querySelector(".popup__image");
const imagePopupCaption = imagePopup.querySelector(".popup__caption");
const statsDefinitions = statsPopup.querySelector(".popup__info_definitions");
const statsUsers = statsPopup.querySelector(".popup__list_users");
const statsPopular = statsPopup.querySelector(".popup__info_popular");
const definitionTemplate = document.querySelector(
  "#popup-info-definition-template",
);
const userPreviewTemplate = document.querySelector(
  "#popup-info-user-preview-template",
);

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

let currentUserData = null;

const setStatus = (message, isError = false) => {
  appStatus.textContent = message;
  appStatus.classList.toggle("status_type_error", isError);
};

const renderUserInfo = (userData) => {
  currentUserData = userData;
  profileName.textContent = userData.name;
  profileDescription.textContent = userData.about;
  profileAvatar.style.backgroundImage = `url("${userData.avatar}")`;
  profileAvatar.setAttribute(
    "aria-label",
    `Изменить аватар пользователя ${userData.name}`,
  );
};

const createCardElement = (cardData) =>
  createCard(cardData, currentUserData._id, {
    onDelete: handleCardDelete,
    onLike: handleCardLike,
    onImageClick: handleImageClick,
  });

const renderCards = (cards) => {
  const cardElements = cards.map(createCardElement);
  cardsList.replaceChildren(...cardElements);
};

const setSubmitButtonLoading = (
  buttonElement,
  formElement,
  isLoading,
  loadingText,
  defaultText,
) => {
  buttonElement.textContent = isLoading ? loadingText : defaultText;
  buttonElement.disabled = isLoading || !formElement.checkValidity();
  buttonElement.classList.toggle(
    validationSettings.inactiveButtonClass,
    buttonElement.disabled,
  );
};

const handleProfileFormSubmit = (event) => {
  event.preventDefault();
  const submitButton = profileForm.querySelector(
    validationSettings.submitButtonSelector,
  );
  setSubmitButtonLoading(
    submitButton,
    profileForm,
    true,
    "Сохранение…",
    "Сохранить",
  );

  setUserInfo({
    name: profileNameInput.value,
    about: profileDescriptionInput.value,
  })
    .then((userData) => {
      renderUserInfo(userData);
      closeModalWindow(profilePopup);
      setStatus("");
    })
    .catch((error) => {
      setStatus(error.message, true);
    })
    .finally(() => {
      setSubmitButtonLoading(
        submitButton,
        profileForm,
        false,
        "Сохранение…",
        "Сохранить",
      );
    });
};

const handleAvatarFormSubmit = (event) => {
  event.preventDefault();
  const submitButton = avatarForm.querySelector(
    validationSettings.submitButtonSelector,
  );
  setSubmitButtonLoading(
    submitButton,
    avatarForm,
    true,
    "Сохранение…",
    "Сохранить",
  );

  setUserAvatar(avatarUrlInput.value)
    .then((userData) => {
      renderUserInfo(userData);
      avatarForm.reset();
      clearValidation(avatarForm, validationSettings);
      closeModalWindow(avatarPopup);
      setStatus("");
    })
    .catch((error) => {
      setStatus(error.message, true);
    })
    .finally(() => {
      setSubmitButtonLoading(
        submitButton,
        avatarForm,
        false,
        "Сохранение…",
        "Сохранить",
      );
    });
};

const handleCardFormSubmit = (event) => {
  event.preventDefault();
  const submitButton = cardForm.querySelector(
    validationSettings.submitButtonSelector,
  );
  setSubmitButtonLoading(
    submitButton,
    cardForm,
    true,
    "Создание…",
    "Создать",
  );

  addCard({
    name: cardNameInput.value,
    link: cardLinkInput.value,
  })
    .then((cardData) => {
      cardsList.prepend(createCardElement(cardData));
      cardForm.reset();
      clearValidation(cardForm, validationSettings);
      closeModalWindow(cardPopup);
      setStatus("");
    })
    .catch((error) => {
      setStatus(error.message, true);
    })
    .finally(() => {
      setSubmitButtonLoading(
        submitButton,
        cardForm,
        false,
        "Создание…",
        "Создать",
      );
    });
};

const handleCardDelete = (cardId, cardElement, deleteButton) => {
  deleteButton.disabled = true;
  deleteButton.setAttribute("aria-label", "Удаление карточки");

  deleteCard(cardId)
    .then(() => {
      cardElement.remove();
      setStatus("");
    })
    .catch((error) => {
      setStatus(error.message, true);
      deleteButton.disabled = false;
      deleteButton.setAttribute("aria-label", "Удалить карточку");
    });
};

const handleCardLike = (cardId, cardElement, likeButton) => {
  const isLiked = likeButton.classList.contains(
    "card__like-button_is-active",
  );

  likeButton.disabled = true;
  changeLikeCardStatus(cardId, isLiked)
    .then((cardData) => {
      updateCardLikeState(cardElement, cardData, currentUserData._id);
      setStatus("");
    })
    .catch((error) => {
      setStatus(error.message, true);
    })
    .finally(() => {
      likeButton.disabled = false;
    });
};

const handleImageClick = (cardData) => {
  imagePopupImage.src = cardData.link;
  imagePopupImage.alt = cardData.name;
  imagePopupCaption.textContent = cardData.name;
  openModalWindow(imagePopup);
};

const createDefinition = (term, value) => {
  const definitionElement = definitionTemplate.content
    .querySelector(".popup__info-item")
    .cloneNode(true);

  definitionElement.querySelector(".popup__info-term").textContent = term;
  definitionElement.querySelector(
    ".popup__info-description",
  ).textContent = value;
  return definitionElement;
};

const createUserPreview = (userData, prefix) => {
  const userElement = userPreviewTemplate.content
    .querySelector(".popup__list-item")
    .cloneNode(true);
  const avatar = userElement.querySelector(".popup__user-avatar");

  avatar.src = userData.avatar;
  avatar.alt = `Аватар пользователя ${userData.name}`;
  userElement.querySelector(".popup__user-name").textContent =
    `${prefix}: ${userData.name}`;
  return userElement;
};

const getCardStatistics = (cards) => {
  const cardOwners = new Map();
  const userLikes = new Map();
  let totalLikes = 0;

  cards.forEach((cardData) => {
    cardOwners.set(cardData.owner._id, cardData.owner);
    (cardData.likes || []).forEach((userData) => {
      totalLikes += 1;
      const currentEntry = userLikes.get(userData._id) || {
        user: userData,
        count: 0,
      };
      currentEntry.count += 1;
      userLikes.set(userData._id, currentEntry);
    });
  });

  const champions = Array.from(userLikes.values());
  const champion = champions.reduce(
    (best, current) => (current.count > best.count ? current : best),
    { user: null, count: 0 },
  );
  const popularCards = [...cards]
    .sort(
      (first, second) =>
        (second.likes?.length || 0) - (first.likes?.length || 0),
    )
    .slice(0, 3);

  return {
    userCount: cardOwners.size,
    totalLikes,
    champion,
    popularCards,
  };
};

const renderCardStatistics = (cards) => {
  const statistics = getCardStatistics(cards);
  const maxLikes =
    statistics.champion.count > 0
      ? String(statistics.champion.count)
      : "Пока нет лайков";

  statsDefinitions.replaceChildren(
    createDefinition("Авторов карточек:", String(statistics.userCount)),
    createDefinition("Всего лайков:", String(statistics.totalLikes)),
    createDefinition("Максимум лайков от одного:", maxLikes),
  );

  statsUsers.replaceChildren();
  if (statistics.champion.user) {
    statsUsers.append(
      createUserPreview(statistics.champion.user, "Чемпион лайков"),
    );
  } else {
    const emptyChampion = document.createElement("li");
    emptyChampion.className = "popup__list-item popup__list-item_type_badge";
    emptyChampion.textContent = "Пока нет лайков";
    statsUsers.append(emptyChampion);
  }

  statsPopular.replaceChildren();
  if (statistics.popularCards.length > 0) {
    statistics.popularCards.forEach((cardData) => {
      statsPopular.append(
        createDefinition(
          cardData.name,
          `${cardData.likes?.length || 0} лайков`,
        ),
      );
    });
  } else {
    statsPopular.append(createDefinition("Карточки:", "Пока нет карточек"));
  }
};

const handleLogoClick = () => {
  getCardList()
    .then((cards) => {
      renderCardStatistics(cards);
      openModalWindow(statsPopup);
      setStatus("");
    })
    .catch((error) => {
      setStatus(error.message, true);
    });
};

profileEditButton.addEventListener("click", () => {
  if (!currentUserData) {
    return;
  }

  profileNameInput.value = currentUserData.name;
  profileDescriptionInput.value = currentUserData.about;
  clearValidation(profileForm, validationSettings);
  openModalWindow(profilePopup);
});

avatarEditButton.addEventListener("click", () => {
  avatarForm.reset();
  clearValidation(avatarForm, validationSettings);
  openModalWindow(avatarPopup);
});

addCardButton.addEventListener("click", () => {
  cardForm.reset();
  clearValidation(cardForm, validationSettings);
  openModalWindow(cardPopup);
});

logoButton.addEventListener("click", handleLogoClick);
profileForm.addEventListener("submit", handleProfileFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);

initModals();
enableValidation(validationSettings);

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, userData]) => {
    renderUserInfo(userData);
    renderCards(cards);
    setStatus("");
  })
  .catch((error) => {
    setStatus(error.message, true);
  });
