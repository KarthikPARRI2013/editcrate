
// EDITCRATE website
console.log("Welcome to EDITCRATE!");

document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".card");

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      console.log("Selected category:", card.querySelector("h3").textContent);
    });
  });
});
