const cohortId = "apf-cohort-203";
const baseUrl = `https://mesto.nomoreparties.co/v1/${cohortId}`;
const viteEnvironment = import.meta.env || {};
const apiToken =
  viteEnvironment.DEV && typeof __MESTO_API_TOKEN__ === "string"
    ? __MESTO_API_TOKEN__
    : "";

const config = {
  baseUrl,
  headers: {
    authorization: apiToken,
    "Content-Type": "application/json",
  },
};

const getResponseData = (response) => {
  if (!response.ok) {
    return Promise.reject(
      new Error(`Ошибка запроса: ${response.status} ${response.statusText}`),
    );
  }

  return response.json();
};

const request = (endpoint, options = {}) => {
  if (!config.headers.authorization) {
    return Promise.reject(
      new Error(
        "API не настроен. Для локального запуска добавьте свежий токен в .env.local как VITE_MESTO_TOKEN.",
      ),
    );
  }

  return fetch(`${config.baseUrl}${endpoint}`, {
    ...options,
    headers: config.headers,
  }).then(getResponseData);
};

export const getUserInfo = () => request("/users/me");

export const getCardList = () => request("/cards");

export const setUserInfo = ({ name, about }) =>
  request("/users/me", {
    method: "PATCH",
    body: JSON.stringify({ name, about }),
  });

export const setUserAvatar = (avatar) =>
  request("/users/me/avatar", {
    method: "PATCH",
    body: JSON.stringify({ avatar }),
  });

export const addCard = ({ name, link }) =>
  request("/cards", {
    method: "POST",
    body: JSON.stringify({ name, link }),
  });

export const deleteCard = (cardId) =>
  request(`/cards/${cardId}`, {
    method: "DELETE",
  });

export const changeLikeCardStatus = (cardId, isLiked) =>
  request(`/cards/likes/${cardId}`, {
    method: isLiked ? "DELETE" : "PUT",
  });
