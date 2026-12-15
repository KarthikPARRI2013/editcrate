
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("resourceSearch");
  const cards = document.querySelectorAll("#resourceCards .card");
  const filterButtons = document.querySelectorAll(".filter-btn");

  let activeFilter = "all";

  function updateCards() {
    const searchText = searchInput.value.toLowerCase().trim();

    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      const matchesSearch = text.includes(searchText);
      const matchesFilter =
        activeFilter === "all" || text.includes(activeFilter);

      card.style.display =
        matchesSearch && matchesFilter ? "" : "none";
    });
  }

  searchInput.addEventListener("input", updateCards);

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;

      filterButtons.forEach(btn =>
        btn.classList.remove("active")
      );

      button.classList.add("active");
      updateCards();
    });
  });
});
