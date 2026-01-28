// Создаем приложение Vue
const { createApp } = Vue;
const { createRouter, createWebHashHistory } = VueRouter;
const { createStore } = Vuex;

const booksModule = {
  namespaced: true,
  
  state: () => ({
    books: [],
    isLoading: false,
    lastFetch: null
  }),
  
  mutations: {
    SET_BOOKS(state, books) {
      state.books = books;
    },
    
    ADD_BOOK(state, book) {
      state.books.push(book);
    },
    
    UPDATE_BOOK(state, updatedBook) {
      const index = state.books.findIndex(b => b.id === updatedBook.id);
      if (index !== -1) {
        state.books.splice(index, 1, updatedBook);
      }
    },
    
    DELETE_BOOK(state, bookId) {
      state.books = state.books.filter(b => b.id !== bookId);
    },
    
    SET_LOADING(state, isLoading) {
      state.isLoading = isLoading;
    },
    
    SET_LAST_FETCH(state) {
      state.lastFetch = new Date().getTime();
    }
  },
  
  actions: {
    // Загрузка книг из localStorage
    loadBooks({ commit }) {
      commit('SET_LOADING', true);
      
      return new Promise((resolve) => {
        setTimeout(() => {
          const savedBooks = localStorage.getItem('vuexBooks');
          
          if (savedBooks) {
            commit('SET_BOOKS', JSON.parse(savedBooks));
          } else {
            // Демо-данные
            const demoBooks = [
              { 
                id: 1, 
                title: "Мастер и Маргарита", 
                author: "Михаил Булгаков", 
                year: 1967, 
                status: "reading",
                description: "Философский роман о добре и зле, написанный Михаилом Булгаковым.",
                genre: "Роман",
                pages: 384,
                rating: 4.8
              },
              { 
                id: 2, 
                title: "Преступление и наказание", 
                author: "Федор Достоевский", 
                year: 1866, 
                status: "read",
                description: "Психологический роман о студенте, совершившем убийство.",
                genre: "Психологический роман",
                pages: 551,
                rating: 4.7
              },
              { 
                id: 3, 
                title: "1984", 
                author: "Джордж Оруэлл", 
                year: 1949, 
                status: "unread",
                description: "Антиутопический роман о тоталитарном обществе.",
                genre: "Антиутопия",
                pages: 328,
                rating: 4.6
              },
              { 
                id: 4, 
                title: "Маленький принц", 
                author: "Антуан де Сент-Экзюпери", 
                year: 1943, 
                status: "read",
                description: "Философская сказка о маленьком принце, путешествующем по планетам.",
                genre: "Философская сказка",
                pages: 96,
                rating: 4.9
              }
            ];
            
            commit('SET_BOOKS', demoBooks);
            localStorage.setItem('vuexBooks', JSON.stringify(demoBooks));
          }
          
          commit('SET_LAST_FETCH');
          commit('SET_LOADING', false);
          resolve();
        }, 300); // Имитация задержки сети
      });
    },
    
    // Добавление новой книги
    addBook({ commit, state }, bookData) {
      return new Promise((resolve) => {
        const newId = state.books.length > 0 
          ? Math.max(...state.books.map(b => b.id)) + 1 
          : 1;
        
        const newBook = {
          id: newId,
          ...bookData,
          addedDate: new Date().toISOString().split('T')[0]
        };
        
        commit('ADD_BOOK', newBook);
        localStorage.setItem('vuexBooks', JSON.stringify(state.books));
        resolve(newBook);
      });
    },
    
    // Обновление книги
    updateBook({ commit, state }, updatedBook) {
      commit('UPDATE_BOOK', updatedBook);
      localStorage.setItem('vuexBooks', JSON.stringify(state.books));
    },
    
    // Удаление книги
    deleteBook({ commit, state }, bookId) {
      commit('DELETE_BOOK', bookId);
      localStorage.setItem('vuexBooks', JSON.stringify(state.books));
    },
    
    // Изменение статуса книги
    changeBookStatus({ commit, state }, { bookId, newStatus }) {
      const book = state.books.find(b => b.id === bookId);
      if (book) {
        const updatedBook = { ...book, status: newStatus };
        commit('UPDATE_BOOK', updatedBook);
        localStorage.setItem('vuexBooks', JSON.stringify(state.books));
      }
    },
    
    // Сброс к демо-данным
    resetToDemo({ commit }) {
      const demoBooks = [
        { 
          id: 1, 
          title: "Мастер и Маргарита", 
          author: "Михаил Булгаков", 
          year: 1967, 
          status: "reading",
          description: "Философский роман о добре и зле.",
          genre: "Роман",
          pages: 384,
          rating: 4.8
        },
        { 
          id: 2, 
          title: "Преступление и наказание", 
          author: "Федор Достоевский", 
          year: 1866, 
          status: "read",
          description: "Психологический роман о студенте.",
          genre: "Психологический роман",
          pages: 551,
          rating: 4.7
        },
        { 
          id: 3, 
          title: "1984", 
          author: "Джордж Оруэлл", 
          year: 1949, 
          status: "unread",
          description: "Антиутопический роман.",
          genre: "Антиутопия",
          pages: 328,
          rating: 4.6
        }
      ];
      
      commit('SET_BOOKS', demoBooks);
      localStorage.setItem('vuexBooks', JSON.stringify(demoBooks));
    }
  },
  
  getters: {
    allBooks: state => state.books,
    
    bookById: state => id => {
      return state.books.find(book => book.id === parseInt(id));
    },
    
    booksByStatus: state => status => {
      return state.books.filter(book => book.status === status);
    },
    
    readBooks: state => state.books.filter(book => book.status === 'read'),
    
    readingBooks: state => state.books.filter(book => book.status === 'reading'),
    
    unreadBooks: state => state.books.filter(book => book.status === 'unread'),
    
    totalBooks: state => state.books.length,
    
    booksCountByStatus: state => {
      return {
        read: state.books.filter(book => book.status === 'read').length,
        reading: state.books.filter(book => book.status === 'reading').length,
        unread: state.books.filter(book => book.status === 'unread').length
      };
    },
    
    isLoading: state => state.isLoading,
    
    lastFetchTime: state => state.lastFetch
  }
};

// Модуль пользователя
const userModule = {
  namespaced: true,
  
  state: () => ({
    user: null,
    isAuthenticated: false
  }),
  
  mutations: {
    SET_USER(state, user) {
      state.user = user;
      state.isAuthenticated = !!user;
    },
    
    CLEAR_USER(state) {
      state.user = null;
      state.isAuthenticated = false;
    },
    
    UPDATE_USER_PROFILE(state, updates) {
      if (state.user) {
        state.user = { ...state.user, ...updates };
      }
    }
  },
  
  actions: {
    login({ commit }, { username, password }) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          // Имитация проверки учетных данных
          if (username && password) {
            const user = {
              id: 1,
              name: username,
              email: `${username}@example.com`,
              joinedDate: new Date().toISOString().split('T')[0],
              readingGoal: 10,
              booksRead: 0
            };
            
            commit('SET_USER', user);
            localStorage.setItem('vuexUser', JSON.stringify(user));
            resolve(user);
          } else {
            reject(new Error('Неверные учетные данные'));
          }
        }, 500);
      });
    },
    
    logout({ commit }) {
      commit('CLEAR_USER');
      localStorage.removeItem('vuexUser');
    },
    
    loadUser({ commit }) {
      const savedUser = localStorage.getItem('vuexUser');
      if (savedUser) {
        commit('SET_USER', JSON.parse(savedUser));
      }
    },
    
    updateProfile({ commit, state }, updates) {
      commit('UPDATE_USER_PROFILE', updates);
      localStorage.setItem('vuexUser', JSON.stringify(state.user));
    }
  },
  
  getters: {
    currentUser: state => state.user,
    isAuthenticated: state => state.isAuthenticated,
    userReadingProgress: state => {
      if (!state.user) return 0;
      return Math.min(state.user.booksRead / state.user.readingGoal * 100, 100);
    }
  }
};

// Модуль уведомлений
const notificationsModule = {
  namespaced: true,
  
  state: () => ({
    notifications: []
  }),
  
  mutations: {
    ADD_NOTIFICATION(state, notification) {
      state.notifications.push({
        ...notification,
        id: Date.now(),
        timestamp: new Date().getTime()
      });
    },
    
    REMOVE_NOTIFICATION(state, notificationId) {
      state.notifications = state.notifications.filter(n => n.id !== notificationId);
    },
    
    CLEAR_NOTIFICATIONS(state) {
      state.notifications = [];
    }
  },
  
  actions: {
    showNotification({ commit }, { message, type = 'info', duration = 3000 }) {
      const notification = { message, type };
      commit('ADD_NOTIFICATION', notification);
      
      // Автоматическое удаление уведомления через duration миллисекунд
      setTimeout(() => {
        commit('REMOVE_NOTIFICATION', notification.id);
      }, duration);
    }
  },
  
  getters: {
    allNotifications: state => state.notifications
  }
};

// Создаем хранилище Vuex
const store = createStore({
  modules: {
    books: booksModule,
    user: userModule,
    notifications: notificationsModule
  },
  
  // Глобальные геттеры
  getters: {
    // Общая статистика библиотеки
    libraryStats: (state, getters) => {
      const booksCount = getters['books/totalBooks'];
      const booksByStatus = getters['books/booksCountByStatus'];
      const user = getters['user/currentUser'];
      
      return {
        totalBooks: booksCount,
        readBooks: booksByStatus.read,
        readingBooks: booksByStatus.reading,
        unreadBooks: booksByStatus.unread,
        userBooksRead: user ? user.booksRead : 0,
        userReadingGoal: user ? user.readingGoal : 0
      };
    },
    
    // Рекомендации книг на основе статуса
    recommendedBooks: (state, getters) => {
      const allBooks = getters['books/allBooks'];
      const unreadBooks = getters['books/unreadBooks'];
      
      // Если есть непрочитанные книги, рекомендуем их
      if (unreadBooks.length > 0) {
        return unreadBooks.slice(0, 3);
      }
      
      // Иначе рекомендуем любые книги
      return allBooks.slice(0, 3);
    }
  }
});

// ========== VUE COMPONENTS ==========

// Компонент: Главная страница
const HomePage = {
  template: `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title"><i class="fas fa-home"></i> Добро пожаловать в вашу книжную полку!</h2>
      </div>
      
      <div v-if="isLoading" class="text-center">
        <p><i class="fas fa-spinner fa-spin"></i> Загрузка данных...</p>
      </div>
      
      <div v-else>
        <p>Здесь вы можете хранить информацию о своих книгах, читать их онлайн и управлять своей коллекцией.</p>
        
        <div class="books-grid mt-20">
          <div class="book-card">
            <div class="book-cover">
              <i class="fas fa-book-open"></i>
            </div>
            <div class="book-info">
              <h3 class="book-title">Всего книг</h3>
              <p class="book-author">В вашей коллекции</p>
              <div class="book-meta">
                <span>{{ stats.totalBooks }}</span>
                <span>шт.</span>
              </div>
            </div>
          </div>
          
          <div class="book-card">
            <div class="book-cover" style="background-color: #fff0f0;">
              <i class="fas fa-bookmark"></i>
            </div>
            <div class="book-info">
              <h3 class="book-title">Прочитано</h3>
              <p class="book-author">Книг прочитано</p>
              <div class="book-meta">
                <span>{{ stats.readBooks }}</span>
                <span>книг</span>
              </div>
            </div>
          </div>
          
          <div class="book-card">
            <div class="book-cover" style="background-color: #f0fff4;">
              <i class="fas fa-clock"></i>
            </div>
            <div class="book-info">
              <h3 class="book-title">В процессе</h3>
              <p class="book-author">Читаю сейчас</p>
              <div class="book-meta">
                <span>{{ stats.readingBooks }}</span>
                <span>книг</span>
              </div>
              <button v-if="readingBooks.length > 0" @click="goToReading" class="read-link">
                <i class="fas fa-book-reader"></i> Продолжить чтение
              </button>
            </div>
          </div>
          
          <div v-if="user" class="book-card">
            <div class="book-cover" style="background-color: #fff8f0;">
              <i class="fas fa-user-check"></i>
            </div>
            <div class="book-info">
              <h3 class="book-title">Моя цель</h3>
              <p class="book-author">Книг в этом году</p>
              <div class="book-meta">
                <span>{{ stats.userBooksRead }} / {{ stats.userReadingGoal }}</span>
                <span>{{ Math.round(stats.userBooksRead / stats.userReadingGoal * 100) }}%</span>
              </div>
              <router-link to="/user" class="read-link">
                <i class="fas fa-chart-line"></i> Статистика
              </router-link>
            </div>
          </div>
        </div>
        
        <!-- Рекомендации -->
        <div class="mt-30" v-if="recommendedBooks.length > 0">
          <h3><i class="fas fa-lightbulb"></i> Рекомендуемые книги</h3>
          <div class="books-grid mt-20">
            <div class="book-card" v-for="book in recommendedBooks" :key="book.id">
              <div class="book-cover" :style="{ backgroundColor: getBookColor(book.id) }">
                <i class="fas fa-book"></i>
              </div>
              <div class="book-info">
                <h3 class="book-title">{{ book.title }}</h3>
                <p class="book-author">{{ book.author }} ({{ book.year }})</p>
                <div class="book-meta">
                  <span :class="getStatusClass(book.status)">{{ getStatusText(book.status) }}</span>
                </div>
                <div class="mt-10">
                  <router-link :to="'/reading/' + book.id" class="read-link">
                    <i class="fas fa-book-reader"></i> Читать
                  </router-link>
                  <button v-if="book.status === 'unread'" @click="startReading(book.id)" class="btn-action toggle">
                    <i class="fas fa-play"></i> Начать
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  
  computed: {
    ...Vuex.mapState({
      isLoading: state => state.books.isLoading
    }),
    
    ...Vuex.mapGetters({
      stats: 'libraryStats',
      recommendedBooks: 'recommendedBooks',
      readingBooks: 'books/readingBooks',
      user: 'user/currentUser'
    })
  },
  
  methods: {
    ...Vuex.mapActions({
      changeBookStatus: 'books/changeBookStatus',
      showNotification: 'notifications/showNotification'
    }),
    
    getBookColor(id) {
      const colors = ['#f0f7ff', '#fff0f0', '#f0fff4', '#fff8f0', '#f8f0ff'];
      return colors[id % colors.length];
    },
    
    getStatusClass(status) {
      const classes = {
        'read': 'status-read',
        'reading': 'status-reading',
        'unread': 'status-unread'
      };
      return classes[status] || '';
    },
    
    getStatusText(status) {
      const texts = {
        'read': 'Прочитано',
        'reading': 'Читаю',
        'unread': 'Не читал'
      };
      return texts[status] || status;
    },
    
    startReading(bookId) {
      this.changeBookStatus({ bookId, newStatus: 'reading' });
      this.showNotification({
        message: 'Вы начали читать книгу!',
        type: 'success'
      });
    },
    
    goToReading() {
      if (this.readingBooks.length > 0) {
        this.$router.push(`/reading/${this.readingBooks[0].id}`);
      }
    }
  },
  
  mounted() {
    // Загружаем книги при монтировании компонента
    this.$store.dispatch('books/loadBooks');
  }
};

// Компонент: Каталог книг
const CatalogPage = {
  template: `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title"><i class="fas fa-th-list"></i> Каталог книг</h2>
        <div class="mt-10">
          <select v-model="filterStatus" class="form-input" style="width: auto;">
            <option value="">Все книги</option>
            <option value="read">Прочитанные</option>
            <option value="reading">Читаемые сейчас</option>
            <option value="unread">Не прочитанные</option>
          </select>
        </div>
      </div>
      
      <div v-if="isLoading" class="text-center">
        <p><i class="fas fa-spinner fa-spin"></i> Загрузка каталога...</p>
      </div>
      
      <div v-else>
        <p>Все книги в вашей коллекции. Нажмите "Читать" чтобы открыть книгу для чтения.</p>
        
        <div class="books-grid mt-20">
          <div class="book-card" v-for="book in filteredBooks" :key="book.id">
            <div class="book-cover" :style="{ backgroundColor: getBookColor(book.id) }">
              <i class="fas fa-book"></i>
            </div>
            <div class="book-info">
              <h3 class="book-title">{{ book.title }}</h3>
              <p class="book-author">{{ book.author }} ({{ book.year }})</p>
              <div class="book-meta">
                <span :class="getStatusClass(book.status)">{{ getStatusText(book.status) }}</span>
                <span>{{ book.genre }}</span>
              </div>
              
              <div class="mt-10">
                <router-link :to="'/reading/' + book.id" class="read-link">
                  <i class="fas fa-book-reader"></i> Читать
                </router-link>
                
                <button @click="toggleStatus(book)" class="btn-action toggle">
                  <i class="fas fa-sync-alt"></i> Статус
                </button>
                
                <button @click="editBook(book)" class="btn-action edit">
                  <i class="fas fa-edit"></i>
                </button>
                
                <button @click="deleteBook(book.id)" class="btn-action delete">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="filteredBooks.length === 0" class="text-center mt-30">
          <p><i class="fas fa-book-open"></i> Нет книг в выбранной категории</p>
        </div>
      </div>
    </div>
  `,
  
  data() {
    return {
      filterStatus: ''
    };
  },
  
  computed: {
    ...Vuex.mapState({
      isLoading: state => state.books.isLoading
    }),
    
    ...Vuex.mapGetters({
      allBooks: 'books/allBooks'
    }),
    
    filteredBooks() {
      if (!this.filterStatus) {
        return this.allBooks;
      }
      return this.allBooks.filter(book => book.status === this.filterStatus);
    }
  },
  
  methods: {
    ...Vuex.mapActions({
      changeBookStatus: 'books/changeBookStatus',
      deleteBookAction: 'books/deleteBook',
      showNotification: 'notifications/showNotification'
    }),
    
    getBookColor(id) {
      const colors = ['#f0f7ff', '#fff0f0', '#f0fff4', '#fff8f0', '#f8f0ff'];
      return colors[id % colors.length];
    },
    
    getStatusClass(status) {
      const classes = {
        'read': 'status-read',
        'reading': 'status-reading',
        'unread': 'status-unread'
      };
      return classes[status] || '';
    },
    
    getStatusText(status) {
      const texts = {
        'read': 'Прочитано',
        'reading': 'Читаю',
        'unread': 'Не читал'
      };
      return texts[status] || status;
    },
    
    toggleStatus(book) {
      const statusOrder = ['unread', 'reading', 'read'];
      const currentIndex = statusOrder.indexOf(book.status);
      const nextIndex = (currentIndex + 1) % statusOrder.length;
      const newStatus = statusOrder[nextIndex];
      
      this.changeBookStatus({ bookId: book.id, newStatus });
      
      this.showNotification({
        message: `Статус книги "${book.title}" изменен на "${this.getStatusText(newStatus)}"`,
        type: 'info'
      });
    },
    
    editBook(book) {
      this.showNotification({
        message: `Редактирование книги "${book.title}"`,
        type: 'info'
      });
      // В реальном приложении здесь можно открыть модальное окно для редактирования
    },
    
    deleteBook(bookId) {
      if (confirm('Вы уверены, что хотите удалить эту книгу?')) {
        this.deleteBookAction(bookId);
        this.showNotification({
          message: 'Книга удалена из коллекции',
          type: 'warning'
        });
      }
    }
  }
};

// Компонент: Страница чтения книги
const ReadingPage = {
  template: `
    <div class="card">
      <div v-if="!currentBook" class="text-center">
        <p><i class="fas fa-book"></i> Книга не найдена</p>
        <router-link to="/catalog" class="read-link mt-20">Вернуться в каталог</router-link>
      </div>
      
      <div v-else>
        <div class="reader-header">
          <h2 class="card-title"><i class="fas fa-book-reader"></i> Читаем: {{ currentBook.title }}</h2>
          <div>
            <span class="book-meta">Автор: {{ currentBook.author }}</span>
            <span class="book-meta ml-20">Жанр: {{ currentBook.genre }}</span>
          </div>
        </div>
        
        <div class="reader-container">
          <div class="reader-content">
            <h3>Глава {{ chapter }}</h3>
            <p>{{ getChapterContent() }}</p>
          </div>
          
          <div class="chapter-nav">
            <button class="nav-button" @click="prevChapter" :disabled="chapter <= 1">
              <i class="fas fa-arrow-left"></i> Предыдущая глава
            </button>
            <span>Глава {{ chapter }} из {{ totalChapters }}</span>
            <button class="nav-button" @click="nextChapter" :disabled="chapter >= totalChapters">
              Следующая глава <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
        
        <div class="mt-20">
          <div class="book-meta">
            <span>Статус: </span>
            <select v-model="bookStatus" @change="updateBookStatus" class="form-input" style="width: auto; display: inline-block; margin-left: 10px;">
              <option value="unread">Не читал</option>
              <option value="reading">Читаю</option>
              <option value="read">Прочитано</option>
            </select>
          </div>
        </div>
        
        <div class="mt-30">
          <h3>Другие книги автора</h3>
          <div class="books-grid">
            <div class="book-card" v-for="book in otherBooksByAuthor" :key="book.id">
              <div class="book-cover" :style="{ backgroundColor: getBookColor(book.id) }">
                <i class="fas fa-book"></i>
              </div>
              <div class="book-info">
                <h3 class="book-title">{{ book.title }}</h3>
                <p class="book-author">{{ book.author }}</p>
                <router-link :to="'/reading/' + book.id" class="read-link">
                  <i class="fas fa-book-reader"></i> Читать эту книгу
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  
  data() {
    return {
      chapter: 1,
      totalChapters: 10,
      bookStatus: 'unread'
    };
  },
  
  computed: {
    bookId() {
      return parseInt(this.$route.params.id);
    },
    
    ...Vuex.mapGetters({
      getBookById: 'books/bookById',
      allBooks: 'books/allBooks'
    }),
    
    currentBook() {
      return this.getBookById(this.bookId);
    },
    
    otherBooksByAuthor() {
      if (!this.currentBook) return [];
      return this.allBooks.filter(
        book => book.author === this.currentBook.author && book.id !== this.currentBook.id
      );
    }
  },
  
  watch: {
    currentBook: {
      immediate: true,
      handler(newBook) {
        if (newBook) {
          this.bookStatus = newBook.status;
        }
      }
    }
  },
  
  methods: {
    ...Vuex.mapActions({
      changeBookStatus: 'books/changeBookStatus',
      showNotification: 'notifications/showNotification'
    }),
    
    getBookColor(id) {
      const colors = ['#f0f7ff', '#fff0f0', '#f0fff4', '#fff8f0', '#f8f0ff'];
      return colors[id % colors.length];
    },
    
    getChapterContent() {
      if (!this.currentBook) return '';
      
      const lorem = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";
      
      return `Это содержание главы ${this.chapter} книги "${this.currentBook.title}". ${this.currentBook.description} ${lorem}`;
    },
    
    prevChapter() {
      if (this.chapter > 1) {
        this.chapter--;
      }
    },
    
    nextChapter() {
      if (this.chapter < this.totalChapters) {
        this.chapter++;
        
        // Если дошли до последней главы, отмечаем как прочитанную
        if (this.chapter === this.totalChapters && this.bookStatus !== 'read') {
          this.bookStatus = 'read';
          this.updateBookStatus();
        }
      }
    },
    
    updateBookStatus() {
      if (this.currentBook && this.currentBook.status !== this.bookStatus) {
        this.changeBookStatus({ 
          bookId: this.currentBook.id, 
          newStatus: this.bookStatus 
        });
        
        this.showNotification({
          message: `Статус книги "${this.currentBook.title}" изменен на "${this.getStatusText(this.bookStatus)}"`,
          type: 'success'
        });
      }
    },
    
    getStatusText(status) {
      const texts = {
        'read': 'Прочитано',
        'reading': 'Читаю',
        'unread': 'Не читал'
      };
      return texts[status] || status;
    }
  }
};

// Компонент: Управление библиотекой
const ManagePage = {
  template: `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title"><i class="fas fa-cog"></i> Управление библиотекой</h2>
      </div>
      
      <div class="form-group">
        <h3>Добавить новую книгу</h3>
        <form @submit.prevent="addBook">
          <div class="form-group">
            <label class="form-label">Название книги:</label>
            <input type="text" class="form-input" v-model="newBook.title" required>
          </div>
          
          <div class="form-group">
            <label class="form-label">Автор:</label>
            <input type="text" class="form-input" v-model="newBook.author" required>
          </div>
          
          <div class="form-group">
            <label class="form-label">Год издания:</label>
            <input type="number" class="form-input" v-model="newBook.year" min="1000" max="2023" required>
          </div>
          
          <div class="form-group">
            <label class="form-label">Жанр:</label>
            <input type="text" class="form-input" v-model="newBook.genre">
          </div>
          
          <div class="form-group">
            <label class="form-label">Описание:</label>
            <textarea class="form-input" v-model="newBook.description" rows="3"></textarea>
          </div>
          
          <div class="form-group">
            <label class="form-label">Статус:</label>
            <select class="form-input" v-model="newBook.status">
              <option value="unread">Не читал</option>
              <option value="reading">Читаю</option>
              <option value="read">Прочитано</option>
            </select>
          </div>
          
          <button type="submit" class="btn-primary">
            <i class="fas fa-plus"></i> Добавить книгу
          </button>
        </form>
      </div>
      
      <div class="mt-30">
        <h3>Статистика библиотеки</h3>
        <div class="books-grid">
          <div class="book-card">
            <div class="book-cover">
              <i class="fas fa-chart-bar"></i>
            </div>
            <div class="book-info">
              <h3 class="book-title">Всего книг</h3>
              <div class="book-meta">
                <span>{{ stats.totalBooks }}</span>
                <span>шт.</span>
              </div>
            </div>
          </div>
          
          <div class="book-card">
            <div class="book-cover" style="background-color: #fff0f0;">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="book-info">
              <h3 class="book-title">Прочитано</h3>
              <div class="book-meta">
                <span>{{ stats.readBooks }}</span>
                <span>книг</span>
              </div>
            </div>
          </div>
          
          <div class="book-card">
            <div class="book-cover" style="background-color: #f0fff4;">
              <i class="fas fa-spinner"></i>
            </div>
            <div class="book-info">
              <h3 class="book-title">В процессе</h3>
              <div class="book-meta">
                <span>{{ stats.readingBooks }}</span>
                <span>книг</span>
              </div>
            </div>
          </div>
          
          <div class="book-card">
            <div class="book-cover" style="background-color: #fff8f0;">
              <i class="fas fa-hourglass-start"></i>
            </div>
            <div class="book-info">
              <h3 class="book-title">В очереди</h3>
              <div class="book-meta">
                <span>{{ stats.unreadBooks }}</span>
                <span>книг</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="mt-30">
        <button class="btn-primary" @click="resetToDemo">
          <i class="fas fa-redo"></i> Сбросить к демо-данным
        </button>
        <button class="btn-primary" style="margin-left: 10px; background-color: #e74c3c;" @click="clearLibrary">
          <i class="fas fa-trash"></i> Очистить библиотеку
        </button>
        <button class="btn-primary" style="margin-left: 10px; background-color: #3498db;" @click="refreshData">
          <i class="fas fa-sync-alt"></i> Обновить данные
        </button>
      </div>
    </div>
  `,
  
  data() {
    return {
      newBook: {
        title: '',
        author: '',
        year: new Date().getFullYear(),
        genre: 'Роман',
        description: '',
        status: 'unread'
      }
    };
  },
  
  computed: {
    ...Vuex.mapGetters({
      stats: 'libraryStats'
    })
  },
  
  methods: {
    ...Vuex.mapActions({
      addBookAction: 'books/addBook',
      resetToDemoAction: 'books/resetToDemo',
      loadBooks: 'books/loadBooks',
      showNotification: 'notifications/showNotification'
    }),
    
    addBook() {
      this.addBookAction(this.newBook)
        .then((addedBook) => {
          this.showNotification({
            message: `Книга "${addedBook.title}" успешно добавлена!`,
            type: 'success'
          });
          
          // Сбросить форму
          this.newBook = {
            title: '',
            author: '',
            year: new Date().getFullYear(),
            genre: 'Роман',
            description: '',
            status: 'unread'
          };
        })
        .catch(error => {
          this.showNotification({
            message: `Ошибка при добавлении книги: ${error.message}`,
            type: 'error'
          });
        });
    },
    
    resetToDemo() {
      if (confirm("Вы уверены, что хотите сбросить библиотеку к демо-данным? Все текущие данные будут заменены.")) {
        this.resetToDemoAction();
        this.showNotification({
          message: 'Библиотека сброшена к демо-данным!',
          type: 'info'
        });
      }
    },
    
    clearLibrary() {
      if (confirm("Вы уверены, что хотите очистить библиотеку? Все данные будут удалены.")) {
        // Для очистки библиотеки просто устанавливаем пустой массив
        this.$store.commit('books/SET_BOOKS', []);
        localStorage.setItem('vuexBooks', JSON.stringify([]));
        this.showNotification({
          message: 'Библиотека очищена!',
          type: 'warning'
        });
      }
    },
    
    refreshData() {
      this.loadBooks();
      this.showNotification({
        message: 'Данные библиотеки обновлены!',
        type: 'info'
      });
    }
  }
};

// Компонент: Страница профиля пользователя
const UserProfilePage = {
  template: `
    <div class="card">
      <div v-if="!isAuthenticated" class="login-form">
        <h2 class="card-title"><i class="fas fa-user"></i> Вход в систему</h2>
        
        <div v-if="isLoginForm">
          <form @submit.prevent="login">
            <div class="form-group">
              <label class="form-label">Имя пользователя:</label>
              <input type="text" class="form-input" v-model="loginData.username" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Пароль:</label>
              <input type="password" class="form-input" v-model="loginData.password" required>
            </div>
            
            <button type="submit" class="btn-primary">
              <i class="fas fa-sign-in-alt"></i> Войти
            </button>
          </form>
          
          <div class="toggle-form">
            <p>Нет аккаунта? <a @click="toggleForm" class="toggle-link">Зарегистрироваться</a></p>
          </div>
        </div>
        
        <div v-else>
          <form @submit.prevent="register">
            <div class="form-group">
              <label class="form-label">Имя пользователя:</label>
              <input type="text" class="form-input" v-model="registerData.username" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Email:</label>
              <input type="email" class="form-input" v-model="registerData.email" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Пароль:</label>
              <input type="password" class="form-input" v-model="registerData.password" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Цель чтения (книг в год):</label>
              <input type="number" class="form-input" v-model="registerData.readingGoal" min="1" max="100" required>
            </div>
            
            <button type="submit" class="btn-primary">
              <i class="fas fa-user-plus"></i> Зарегистрироваться
            </button>
          </form>
          
          <div class="toggle-form">
            <p>Уже есть аккаунт? <a @click="toggleForm" class="toggle-link">Войти</a></p>
          </div>
        </div>
      </div>
      
      <div v-else>
        <div class="card-header">
          <h2 class="card-title"><i class="fas fa-user"></i> Профиль пользователя: {{ user.name }}</h2>
        </div>
        
        <div class="profile-card">
          <div class="profile-sidebar">
            <h3>Статистика</h3>
            <div class="profile-stats">
              <div class="stat-item">
                <span>Дата регистрации:</span>
                <strong>{{ user.joinedDate }}</strong>
              </div>
              <div class="stat-item">
                <span>Прочитано книг:</span>
                <strong>{{ user.booksRead }}</strong>
              </div>
              <div class="stat-item">
                <span>Цель чтения:</span>
                <strong>{{ user.readingGoal }} книг/год</strong>
              </div>
              <div class="stat-item">
                <span>Прогресс:</span>
                <strong>{{ Math.round(userReadingProgress) }}%</strong>
              </div>
            </div>
            
            <div class="mt-20">
              <button @click="logout" class="btn-primary" style="background-color: #e74c3c;">
                <i class="fas fa-sign-out-alt"></i> Выйти
              </button>
            </div>
          </div>
          
          <div>
            <h3>Редактирование профиля</h3>
            <form @submit.prevent="updateProfile">
              <div class="form-group">
                <label class="form-label">Имя пользователя:</label>
                <input type="text" class="form-input" v-model="profileData.name" required>
              </div>
              
              <div class="form-group">
                <label class="form-label">Email:</label>
                <input type="email" class="form-input" v-model="profileData.email" required>
              </div>
              
              <div class="form-group">
                <label class="form-label">Цель чтения (книг в год):</label>
                <input type="number" class="form-input" v-model="profileData.readingGoal" min="1" max="100" required>
              </div>
              
              <button type="submit" class="btn-primary">
                <i class="fas fa-save"></i> Сохранить изменения
              </button>
            </form>
            
            <div class="mt-30">
              <h3>Мои последние книги</h3>
              <div class="books-grid">
                <div class="book-card" v-for="book in readBooks" :key="book.id">
                  <div class="book-cover" :style="{ backgroundColor: getBookColor(book.id) }">
                    <i class="fas fa-book"></i>
                  </div>
                  <div class="book-info">
                    <h3 class="book-title">{{ book.title }}</h3>
                    <p class="book-author">{{ book.author }}</p>
                    <span class="status-badge status-read">Прочитано</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  
  data() {
    return {
      isLoginForm: true,
      loginData: {
        username: '',
        password: ''
      },
      registerData: {
        username: '',
        email: '',
        password: '',
        readingGoal: 10
      },
      profileData: {
        name: '',
        email: '',
        readingGoal: 10
      }
    };
  },
  
  computed: {
    ...Vuex.mapGetters({
      user: 'user/currentUser',
      isAuthenticated: 'user/isAuthenticated',
      userReadingProgress: 'user/userReadingProgress',
      readBooks: 'books/readBooks'
    })
  },
  
  watch: {
    user: {
      immediate: true,
      handler(newUser) {
        if (newUser) {
          this.profileData.name = newUser.name;
          this.profileData.email = newUser.email;
          this.profileData.readingGoal = newUser.readingGoal;
        }
      }
    }
  },
  
  methods: {
    ...Vuex.mapActions({
      loginAction: 'user/login',
      logoutAction: 'user/logout',
      updateProfileAction: 'user/updateProfile',
      showNotification: 'notifications/showNotification'
    }),
    
    getBookColor(id) {
      const colors = ['#f0f7ff', '#fff0f0', '#f0fff4', '#fff8f0', '#f8f0ff'];
      return colors[id % colors.length];
    },
    
    login() {
      this.loginAction(this.loginData)
        .then(() => {
          this.showNotification({
            message: `Добро пожаловать, ${this.loginData.username}!`,
            type: 'success'
          });
          this.loginData = { username: '', password: '' };
        })
        .catch(error => {
          this.showNotification({
            message: `Ошибка входа: ${error.message}`,
            type: 'error'
          });
        });
    },
    
    register() {
      // В нашем упрощенном примере регистрация - это просто логин с новыми данными
      this.loginAction({
        username: this.registerData.username,
        password: this.registerData.password
      })
        .then(() => {
          // Обновляем профиль с дополнительными данными
          this.updateProfileAction({
            email: this.registerData.email,
            readingGoal: this.registerData.readingGoal
          });
          
          this.showNotification({
            message: `Аккаунт успешно создан! Добро пожаловать, ${this.registerData.username}!`,
            type: 'success'
          });
          
          this.registerData = {
            username: '',
            email: '',
            password: '',
            readingGoal: 10
          };
        })
        .catch(error => {
          this.showNotification({
            message: `Ошибка регистрации: ${error.message}`,
            type: 'error'
          });
        });
    },
    
    logout() {
      this.logoutAction();
      this.showNotification({
        message: 'Вы вышли из системы',
        type: 'info'
      });
    },
    
    updateProfile() {
      this.updateProfileAction(this.profileData);
      this.showNotification({
        message: 'Профиль успешно обновлен!',
        type: 'success'
      });
    },
    
    toggleForm() {
      this.isLoginForm = !this.isLoginForm;
    }
  }
};

// Компонент для отображения уведомлений
const NotificationComponent = {
  template: `
    <div v-if="notifications.length > 0" class="notifications-container">
      <div v-for="notification in notifications" 
           :key="notification.id" 
           class="notification"
           :class="'notification-' + notification.type">
        <p>{{ notification.message }}</p>
        <button @click="removeNotification(notification.id)" class="btn-action" style="background: transparent; color: white;">
          <i class="fas fa-times"></i>
        </button>
      </div>
    </div>
  `,
  
  computed: {
    ...Vuex.mapGetters({
      notifications: 'notifications/allNotifications'
    })
  },
  
  methods: {
    ...Vuex.mapActions({
      removeNotification: 'notifications/removeNotification'
    })
  }
};

// ========== VUE ROUTER ==========

// Определяем маршруты
const routes = [
  { path: '/', component: HomePage },
  { path: '/catalog', component: CatalogPage },
  { path: '/reading/:id', component: ReadingPage, props: true },
  { path: '/manage', component: ManagePage },
  { path: '/user', component: UserProfilePage }
];

// Создаем маршрутизатор
const router = createRouter({
  history: createWebHashHistory(),
  routes
});

const app = createApp({
  template: `
    <div>
      <notification-component></notification-component>
      <router-view></router-view>
    </div>
  `,
  
  computed: {
    ...Vuex.mapGetters({
      user: 'user/currentUser',
      totalBooks: 'books/totalBooks',
      readBooksCount: state => state.books.booksCountByStatus?.read || 0
    })
  },
  
  mounted() {
    // Загружаем данные пользователя при запуске приложения
    this.$store.dispatch('user/loadUser');
  }
});

// Регистрируем компоненты
app.component('notification-component', NotificationComponent);

// Используем Vuex и Vue Router
app.use(store);
app.use(router);

app.mount('#app');