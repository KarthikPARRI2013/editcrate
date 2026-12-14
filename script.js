
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("resourceSearch");
  const cards = document.querySelectorAll("#resourceCards .card");

  if (!searchInput) return;

  searchInput.addEventListener("input", () => {
    const searchText = searchInput.value.toLowerCase().trim();

    cards.forEach((card) => {
      const cardText = card.textContent.toLowerCase();

      card.style.display = cardText.includes(searchText)
        ? ""
        : "none";
    });
  });
});
