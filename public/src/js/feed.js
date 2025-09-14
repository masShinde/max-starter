var shareImageButton = document.querySelector("#share-image-button");
var createPostArea = document.querySelector("#create-post");
var closeCreatePostModalButton = document.querySelector(
  "#close-create-post-modal-btn"
);
var sharedAreaMoments = document.querySelector("#shared-moments");
const url = "https://httpbin.org/get";

function openCreatePostModal() {
  createPostArea.style.display = "block";
  if (deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function (choiceResult) {
      console.log(choiceResult.outcome);
      if (choiceResult.outcome === "dismissed") {
        console.log("User cancelled installation");
      } else {
        console.log("User added to home screen");
      }
      deferredPrompt = null;
    });
  }
}

function closeCreatePostModal() {
  createPostArea.style.display = "none";
}

shareImageButton.addEventListener("click", openCreatePostModal);

closeCreatePostModalButton.addEventListener("click", closeCreatePostModal);

// Example of cache on demand for user requested assets

// function onSavedButtonClick(e){
//   console.log("clicked");
//   if('caches' in window){
//     caches.open('user-requested')
//     .then((cache) => {
//       cache.add('https://httpbin.org/get');
//       cache.add('/src/images/sf-image.jpeg')
//     })
//   }
// }

function clearCards() {
  while (sharedAreaMoments.hasChildNodes()) {
    sharedAreaMoments.removeChild(sharedAreaMoments.lastChild);
  }
}

function createCard() {
  const cardWrapper = document.createElement("div");
  cardWrapper.className = "shared-moment-card mdl-card mdl-shadow--2dp";
  const cardTitle = document.createElement("div");
  cardTitle.className = "mdl-card__title";
  cardTitle.style.backgroundImage = 'url("/src/images/sf-image.jpeg")';
  cardTitle.style.backgroundSize = "cover";
  cardTitle.style.height = "180px";
  cardWrapper.appendChild(cardTitle);
  const cardTitleTextElement = document.createElement("h2");
  cardTitleTextElement.style.color = "white";
  cardTitleTextElement.className = "mdl-card__title-text";
  cardTitleTextElement.textContent = "San Francisco Trip";
  cardTitle.appendChild(cardTitleTextElement);
  const cardSupportingText = document.createElement("div");
  cardSupportingText.className = "mdl-card__supporting-text";
  cardSupportingText.textContent = "In San Francisco";
  cardSupportingText.style.textAlign = "center";
  // var cardButton = document.createElement('button');
  // cardButton.textContent = "save"
  // cardButton.addEventListener('click', onSavedButtonClick)
  // cardWrapper.appendChild(cardButton)
  cardWrapper.appendChild(cardSupportingText);
  componentHandler.upgradeElement(cardWrapper);
  sharedAreaMoments.appendChild(cardWrapper);
}

let isNetworkDataReceived = false;
fetch(url, {
  headers: {
    "Access-Control-Allow-Origin": "*",
  },
})
  .then((res) => {
    return res.json();
  })
  .then((data) => {
    isNetworkDataReceived = true;
    clearCards();
    createCard();
  });

if ("caches" in window) {
  caches
    .match(url)
    .then(function (response) {
      if (response) {
        return response.json();
      }
    })
    .then(function (data) {
      console.log(data);
      if (!isNetworkDataReceived) {
        clearCards();
        createCard();
      }
    });
}
