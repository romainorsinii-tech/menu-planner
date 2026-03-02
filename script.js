class MenuPlanner {
  constructor() {
      this.favoriteDishes = JSON.parse(localStorage.getItem('favoriteDishes')) || [];
      this.currentWeekPlan = null;
      this.daysOfWeek = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
      this.meals = ['midi', 'soir'];
      
      this.init();
  }
  
  init() {
      // Écouteurs d'événements
      document.getElementById('dishForm').addEventListener('submit', (e) => this.addDish(e));
      document.getElementById('weeklyForm').addEventListener('submit', (e) => this.generateWeeklyPlan(e));
      
      // Afficher les plats favoris
      this.displayFavorites();
  }
  
  addDish(e) {
      e.preventDefault();
      
      const dish = {
          id: Date.now(),
          name: document.getElementById('dishName').value,
          season: document.getElementById('dishSeason').value,
          type: document.getElementById('dishType').value
      };
      
      this.favoriteDishes.push(dish);
      this.saveToLocalStorage();
      this.displayFavorites();
      
      // Réinitialiser le formulaire
      e.target.reset();
  }
  
  deleteDish(id) {
      this.favoriteDishes = this.favoriteDishes.filter(dish => dish.id !== id);
      this.saveToLocalStorage();
      this.displayFavorites();
  }
  
  displayFavorites() {
      const container = document.getElementById('favoritesList');
      
      if (this.favoriteDishes.length === 0) {
          container.innerHTML = '<p class="empty-message">Aucun plat favori. Ajoutez-en un !</p>';
          return;
      }
      
      container.innerHTML = this.favoriteDishes.map(dish => `
          <div class="dish-card">
              <h3>${dish.name}</h3>
              <div class="dish-tags">
                  <span class="tag">${this.getSeasonLabel(dish.season)}</span>
                  <span class="tag">${this.getTypeLabel(dish.type)}</span>
              </div>
              <button class="delete-btn" onclick="menuPlanner.deleteDish(${dish.id})">×</button>
          </div>
      `).join('');
  }
  
  generateWeeklyPlan(e) {
      e.preventDefault();
      
      const season = document.getElementById('weekSeason').value;
      const type = document.getElementById('weekType').value;
      
      // Filtrer les plats selon les préférences
      let availableDishes = this.favoriteDishes.filter(dish => {
          const seasonMatch = season === 'toutes' || dish.season === season || dish.season === 'toutes';
          const typeMatch = type === 'tous' || dish.type === type;
          return seasonMatch && typeMatch;
      });
      
      if (availableDishes.length === 0) {
          alert('Aucun plat ne correspond à vos critères. Ajoutez d\'abord des plats favoris !');
          return;
      }
      
      // Générer le planning
      this.currentWeekPlan = {};
      
      for (let day of this.daysOfWeek) {
          this.currentWeekPlan[day] = {};
          for (let meal of this.meals) {
              // Sélectionner un plat aléatoire
              const randomIndex = Math.floor(Math.random() * availableDishes.length);
              this.currentWeekPlan[day][meal] = availableDishes[randomIndex];
          }
      }
      
      this.displayWeeklyPlan();
  }
  
  rerollMeal(day, meal) {
      if (!this.currentWeekPlan) return;
      
      const season = document.getElementById('weekSeason').value;
      const type = document.getElementById('weekType').value;
      
      // Filtrer les plats disponibles
      let availableDishes = this.favoriteDishes.filter(dish => {
          const seasonMatch = season === 'toutes' || dish.season === season || dish.season === 'toutes';
          const typeMatch = type === 'tous' || dish.type === type;
          return seasonMatch && typeMatch;
      });
      
      if (availableDishes.length === 0) return;
      
      // Sélectionner un nouveau plat différent de l'actuel si possible
      let newDish;
      const currentDish = this.currentWeekPlan[day][meal];
      
      do {
          const randomIndex = Math.floor(Math.random() * availableDishes.length);
          newDish = availableDishes[randomIndex];
      } while (availableDishes.length > 1 && newDish.id === currentDish.id);
      
      this.currentWeekPlan[day][meal] = newDish;
      this.displayWeeklyPlan();
  }
  
  displayWeeklyPlan() {
      const planningSection = document.getElementById('weeklyPlanning');
      const planningGrid = document.getElementById('planningGrid');
      
      planningSection.style.display = 'block';
      
      planningGrid.innerHTML = this.daysOfWeek.map(day => `
          <div class="day-card">
              <h3>${day}</h3>
              ${this.meals.map(meal => `
                  <div class="meal">
                      <div class="meal-header">
                          <span class="meal-type">${meal === 'midi' ? '🍱 Midi' : '🌙 Soir'}</span>
                          <button class="reroll-btn" onclick="menuPlanner.rerollMeal('${day}', '${meal}')">
                              🔄 Reroll
                          </button>
                      </div>
                      <div class="meal-name">${this.currentWeekPlan[day][meal].name}</div>
                      <div class="meal-tags">
                          <span class="meal-tag">${this.getSeasonLabel(this.currentWeekPlan[day][meal].season)}</span>
                          <span class="meal-tag">${this.getTypeLabel(this.currentWeekPlan[day][meal].type)}</span>
                      </div>
                  </div>
              `).join('')}
          </div>
      `).join('');
  }
  
  getSeasonLabel(season) {
      const labels = {
          'printemps': '🌸 Printemps',
          'ete': '☀️ Été',
          'automne': '🍂 Automne',
          'hiver': '❄️ Hiver',
          'toutes': '🌍 Toutes saisons'
      };
      return labels[season] || season;
  }
  
  getTypeLabel(type) {
      const labels = {
          'viande': '🥩 Viande',
          'poisson': '🐟 Poisson',
          'vegetarien': '🥗 Végétarien',
          'vegan': '🌱 Vegan',
          'pates': '🍝 Pâtes',
          'riz': '🍚 Riz',
          'soupe': '🥣 Soupe',
          'salade': '🥗 Salade',
          'tous': '📋 Tous types'
      };
      return labels[type] || type;
  }
  
  saveToLocalStorage() {
      localStorage.setItem('favoriteDishes', JSON.stringify(this.favoriteDishes));
  }
}

// Initialisation de l'application
const menuPlanner = new MenuPlanner();
