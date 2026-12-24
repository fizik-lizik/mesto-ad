const cohortId = "apf-cohort-203";
const viteEnvironment = import.meta.env || {};
const apiToken =
  viteEnvironment.DEV && typeof __MESTO_API_TOKEN__ === "string"
    ? __MESTO_API_TOKEN__
    : "";
const baseUrl = viteEnvironment.DEV
  ? `https://mesto.nomoreparties.co/v1/${cohortId}`
  : "https://summer-river-a54b.lizik-fi3ik.workers.dev";
const apiConfigurationError = viteEnvironment.DEV
  ? "API не настроен. Для локального запуска добавьте свой токен в .env.local."
  : "Не удалось подключиться к Mesto API. Для опубликованной версии требуется серверный прокси.";

const headers = {
  "Content-Type": "application/json",
};

if (apiToken) {
  headers.authorization = apiToken;
}

const config = {
  baseUrl,
  headers,
};

const getResponseData = (response) => {
  if (!response.ok) {
    return Promise.reject(
      new Error(`Ошибка запроса к Mesto API: ${response.status} ${response.statusText}`),
    );
  }

  return response.json();
};

const request = (endpoint, options = {}) => {
  if (viteEnvironment.DEV && !apiToken) {
    return Promise.reject(new Error(apiConfigurationError));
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
