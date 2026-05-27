<template>
  <div class="home">
    <!-- 顶部导航栏 -->
    <nav class="navbar">
      <div class="navbar-container">
        <div class="navbar-left">
          <div class="logo">
            <router-link to="/" class="logo-link">
              <span class="logo-icon">🎉</span>
              <span class="logo-text">校园活动集散平台</span>
            </router-link>
          </div>
        </div>
        <div class="navbar-center">
          <div class="navbar-menu">
            <router-link to="/" class="menu-item active">首页</router-link>
            <span class="menu-item" @click="checkLoginAndNavigate('/create')">发起活动</span>
            <span class="menu-item" @click="checkLoginAndNavigate('/my-activities')">我发起的活动</span>
            <span class="menu-item" @click="checkLoginAndNavigate('/profile')">个人中心</span>
            <span class="menu-item" @click="navigateToAdmin" v-if="isAdmin">管理员</span>
          </div>
        </div>
        <div class="navbar-right">
          <button @click="logout" class="nav-btn logout-btn" v-if="isLoggedIn">退出</button>
          <router-link v-else to="/auth" class="nav-btn login-btn">登录/注册</router-link>
        </div>
      </div>
    </nav>

    <!-- 轮播图 -->
    <div class="carousel">
      <div v-if="hotActivities.length > 0" class="carousel-container" :style="{ transform: `translateX(-${currentSlide * 100}%)` }">
        <div 
          v-for="(activity, index) in hotActivities" 
          :key="activity._id" 
          class="carousel-item" 
          :class="{ active: currentSlide === index }"
          :style="{ backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${getActivityBackground(activity.type)}')` }"
        >
          <div class="carousel-content">
            <h2>{{ activity.title }}</h2>
            <p>{{ formatDate(activity.startTime) }}</p>
            <router-link :to="`/activity/${activity._id}`" class="carousel-btn">立即报名</router-link>
          </div>
        </div>
      </div>
      <div v-else class="carousel-container">
        <div class="carousel-item active">
          <div class="carousel-content">
            <h2>暂无热门活动</h2>
            <p>快来发起第一个活动吧！</p>
            <router-link to="/create" class="carousel-btn">发起活动</router-link>
          </div>
        </div>
      </div>
      <div v-if="hotActivities.length > 0" class="carousel-indicators">
        <span 
          v-for="(activity, index) in hotActivities" 
          :key="activity._id" 
          class="indicator" 
          :class="{ active: currentSlide === index }"
          @click="currentSlide = index"
        ></span>
      </div>
    </div>

    <!-- 分类标签 -->
    <div class="categories">
      <div class="category-item" :class="{ active: selectedCategory === '全部' }" @click="selectCategory('全部')">
        <div class="category-icon">🏠</div>
        <span>全部</span>
      </div>
      <div class="category-item" :class="{ active: selectedCategory === '学习研讨' }" @click="selectCategory('学习研讨')">
        <div class="category-icon">📚</div>
        <span>学习研讨</span>
      </div>
      <div class="category-item" :class="{ active: selectedCategory === '体育健身' }" @click="selectCategory('体育健身')">
        <div class="category-icon">🏃</div>
        <span>体育健身</span>
      </div>
      <div class="category-item" :class="{ active: selectedCategory === '兴趣交流' }" @click="selectCategory('兴趣交流')">
        <div class="category-icon">🎨</div>
        <span>兴趣交流</span>
      </div>
      <div class="category-item" :class="{ active: selectedCategory === '文化艺术' }" @click="selectCategory('文化艺术')">
        <div class="category-icon">🎭</div>
        <span>文化艺术</span>
      </div>
      <div class="category-item" :class="{ active: selectedCategory === '志愿服务' }" @click="selectCategory('志愿服务')">
        <div class="category-icon">🤝</div>
        <span>志愿服务</span>
      </div>
      <div class="category-item" :class="{ active: selectedCategory === '职业发展' }" @click="selectCategory('职业发展')">
        <div class="category-icon">💼</div>
        <span>职业发展</span>
      </div>
      <div class="category-item" :class="{ active: selectedCategory === '科技竞赛' }" @click="selectCategory('科技竞赛')">
        <div class="category-icon">🔬</div>
        <span>科技竞赛</span>
      </div>
      <div class="category-item" :class="{ active: selectedCategory === '创业' }" @click="selectCategory('创业')">
        <div class="category-icon">🚀</div>
        <span>创业</span>
      </div>
      <div class="category-item" :class="{ active: selectedCategory === 'AI' }" @click="selectCategory('AI')">
        <div class="category-icon">🤖</div>
        <span>AI</span>
      </div>
    </div>

    <!-- 活动列表 -->
    <div class="activity-section">
      <div class="section-header">
        <h2>热门活动</h2>
        <router-link to="/create" class="create-btn" v-if="isLoggedIn">创建活动</router-link>
      </div>
      <div class="activity-list">
        <div v-for="activity in filteredActivities" :key="activity._id" class="activity-card">
          <div class="activity-image">
            <img :src="activity.type === '体育健身' && activity.sportType ? getSportImage(activity.sportType) : getActivityImage(activity.type)" :alt="activity.title">
          </div>
          <div class="activity-content">
            <h3 class="activity-title">{{ activity.title }}</h3>
            <p class="activity-description">{{ activity.description }}</p>
            <div class="activity-info">
              <span class="activity-type">{{ activity.type }}</span>
              <span class="activity-time">{{ formatDate(activity.startTime) }}</span>
              <span class="activity-location">{{ activity.location }}</span>
            </div>
            <div class="activity-footer">
              <span class="activity-status">{{ getActivityStatus(activity) }}</span>
              <span class="activity-participants">{{ activity.participants.length }}/{{ activity.maxParticipants }}</span>
              <router-link :to="`/activity/${activity._id}`" class="activity-detail-btn">查看详情</router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'Home',
  data() {
    return {
      activities: [],
      selectedCategory: '全部',
      currentSlide: 0
    };
  },
  computed: {
    isLoggedIn() {
      return localStorage.getItem('user') !== null;
    },
    isAdmin() {
      const user = localStorage.getItem('user');
      if (!user) return false;
      try {
        const userData = JSON.parse(user);
        return userData.isAdmin === true;
      } catch (error) {
        return false;
      }
    },
    currentUser() {
      const user = localStorage.getItem('user');
      if (!user) return { name: '' };
      try {
        return JSON.parse(user);
      } catch (error) {
        return { name: '' };
      }
    },
    activeActivities() {
      return this.activities.filter(activity => {
        const status = this.getActivityStatus(activity);
        return status !== '已结束';
      });
    },
    filteredActivities() {
      let filtered = this.activeActivities;
      
      // 按分类筛选
      if (this.selectedCategory !== '全部') {
        filtered = filtered.filter(activity => activity.type === this.selectedCategory);
      }
      
      // 按热门程度排序（参与人数最多的排前面）
      filtered.sort((a, b) => {
        const participantsA = a.participants ? a.participants.length : 0;
        const participantsB = b.participants ? b.participants.length : 0;
        return participantsB - participantsA;
      });
      
      return filtered;
    },
    hotActivities() {
      // 获取未结束的活动
      const active = this.activeActivities;
      
      // 按参与人数排序，取前3个最热门的活动
      return active
        .sort((a, b) => {
          const participantsA = a.participants ? a.participants.length : 0;
          const participantsB = b.participants ? b.participants.length : 0;
          return participantsB - participantsA;
        })
        .slice(0, 3);
    }
  },
  mounted() {
    this.fetchActivities();
    
    // 轮播图自动切换
    this.carouselInterval = setInterval(() => {
      if (this.hotActivities.length > 0) {
        this.currentSlide = (this.currentSlide + 1) % this.hotActivities.length;
      }
    }, 5000);
  },
  beforeUnmount() {
    // 清理定时器
    if (this.carouselInterval) {
      clearInterval(this.carouselInterval);
    }
  },
  methods: {
    getSportImage(sportType) {
      const sportImages = {
        '篮球': 'https://img.icons8.com/color/96/000000/basketball.png',
        '足球': 'https://img.icons8.com/color/96/000000/football.png',
        '羽毛球': 'https://img.icons8.com/color/96/000000/badminton.png',
        '乒乓球': 'https://img.icons8.com/color/96/000000/table-tennis.png',
        '网球': 'https://img.icons8.com/color/96/000000/tennis.png',
        '排球': 'https://img.icons8.com/color/96/000000/volleyball.png',
        '游泳': 'https://img.icons8.com/color/96/000000/swimming.png',
        '跑步': 'https://img.icons8.com/color/96/000000/running.png',
        '健身': 'https://img.icons8.com/color/96/000000/fitness.png',
        '瑜伽': 'https://img.icons8.com/color/96/000000/yoga.png',
        '舞蹈': 'https://img.icons8.com/color/96/000000/dancing.png',
        '武术': 'https://img.icons8.com/color/96/000000/martial-arts.png',
        '攀岩': 'https://img.icons8.com/color/96/000000/rock-climbing.png',
        '骑行': 'https://img.icons8.com/color/96/000000/bicycle.png',
        '徒步': 'https://img.icons8.com/color/96/000000/hiking.png',
        '其他': 'https://img.icons8.com/color/96/000000/sports.png'
      };
      return sportImages[sportType] || 'https://img.icons8.com/color/96/000000/event.png';
    },
    getActivityImage(activityType) {
      const activityImages = {
        '学习研讨': 'https://via.placeholder.com/512x512?text=学习研讨',
        '体育健身': 'https://via.placeholder.com/512x512?text=体育健身',
        '兴趣交流': 'https://via.placeholder.com/512x512?text=兴趣交流',
        '文化艺术': 'https://via.placeholder.com/512x512?text=文化艺术',
        '志愿服务': 'https://via.placeholder.com/512x512?text=志愿服务',
        '职业发展': 'https://via.placeholder.com/512x512?text=职业发展',
        '科技竞赛': 'https://via.placeholder.com/512x512?text=科技竞赛',
        '创业': 'https://via.placeholder.com/512x512?text=创业',
        'AI': 'https://via.placeholder.com/512x512?text=AI',
        '其他': 'https://via.placeholder.com/512x512?text=其他'
      };
      return activityImages[activityType] || 'https://via.placeholder.com/512x512?text=活动';
    },
    getActivityBackground(activityType) {
      const activityBackgrounds = {
        '学习研讨': 'https://via.placeholder.com/1024x576?text=学习研讨',
        '体育健身': 'https://via.placeholder.com/1024x576?text=体育健身',
        '兴趣交流': 'https://via.placeholder.com/1024x576?text=兴趣交流',
        '文化艺术': 'https://via.placeholder.com/1024x576?text=文化艺术',
        '志愿服务': 'https://via.placeholder.com/1024x576?text=志愿服务',
        '职业发展': 'https://via.placeholder.com/1024x576?text=职业发展',
        '科技竞赛': 'https://via.placeholder.com/1024x576?text=科技竞赛',
        '创业': 'https://via.placeholder.com/1024x576?text=创业',
        'AI': 'https://via.placeholder.com/1024x576?text=AI',
        '其他': 'https://via.placeholder.com/1024x576?text=其他'
      };
      return activityBackgrounds[activityType] || 'https://via.placeholder.com/1024x576?text=活动';
    },
    getActivityStatus(activity) {
      const now = new Date();
      const startTime = new Date(activity.startTime);
      const endTime = new Date(activity.endTime);
      
      if (now < startTime) {
        return '未开始';
      } else if (now >= startTime && now <= endTime) {
        return '进行中';
      } else {
        return '已结束';
      }
    },
    async fetchActivities() {
      try {
        const response = await axios.get('/api/activities');
        console.log('Home页面获取到的活动:', response.data);
        this.activities = response.data;
      } catch (error) {
        console.error('获取活动失败:', error);
      }
    },
    async clearDatabase() {
      if (confirm('确定要清理所有数据库数据吗？此操作不可恢复！')) {
        try {
          console.log('开始清理活动数据...');
          const activityResponse = await axios.delete('/api/activities/clear');
          console.log('活动数据清理成功:', activityResponse.data);
          
          console.log('开始清理用户数据...');
          const userResponse = await axios.delete('/api/users/clear');
          console.log('用户数据清理成功:', userResponse.data);
          
          this.fetchActivities();
          alert('数据库清理成功');
        } catch (error) {
          console.error('清理数据库失败:', error);
          if (error.response) {
            console.error('错误响应:', error.response.data);
            alert('清理数据库失败: ' + error.response.data.message);
          } else if (error.request) {
            console.error('请求发送失败:', error.request);
            alert('清理数据库失败: 无法连接到服务器');
          } else {
            console.error('错误信息:', error.message);
            alert('清理数据库失败: ' + error.message);
          }
        }
      }
    },
    formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleString();
    },
    logout() {
      localStorage.removeItem('user');
      this.$router.push('/auth');
    },
    checkLoginAndNavigate(path) {
      if (!this.isLoggedIn) {
        alert('请先登录');
        this.$router.push('/auth');
      } else {
        this.$router.push(path);
      }
    },
    navigateToAdmin() {
      this.$router.push('/auth?tab=admin');
    },
    selectCategory(category) {
      this.selectedCategory = category;
    }
  }
};
</script>

<style scoped>
/* 全局样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 导航栏 */
.navbar {
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
  width: 100%;
}

.navbar-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
}

.navbar-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: #333;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  font-size: 20px;
  font-weight: bold;
  color: #4CAF50;
}

.navbar-center {
  display: flex;
  align-items: center;
  flex: 2;
  justify-content: center;
}

.navbar-menu {
  display: flex;
  gap: 30px;
}

.menu-item {
  text-decoration: none;
  color: #333;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.menu-item:hover,
.menu-item.active {
  color: #4CAF50;
  background-color: rgba(76, 175, 80, 0.1);
}

.navbar-right {
  display: flex;
  align-items: center;
  flex: 1;
  justify-content: flex-end;
}

.nav-btn {
  text-decoration: none;
  color: #333;
  font-size: 14px;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.nav-btn:hover {
  background-color: #f5f5f5;
}

.login-btn {
  background-color: #4CAF50;
  color: white;
}

.login-btn:hover {
  background-color: #45a049;
  color: white;
}

.logout-btn {
  padding: 8px 16px;
  background-color: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  font-size: 14px;
}

.logout-btn:hover {
  background-color: #d32f2f;
}

/* 轮播图 */
.carousel {
  position: relative;
  height: 400px;
  overflow: hidden;
  margin-bottom: 40px;
}

.carousel-container {
  display: flex;
  height: 100%;
  transition: transform 0.5s ease;
}

.carousel-item {
  flex: 0 0 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  position: relative;
}

.carousel-content {
  position: absolute;
  left: 10%;
  top: 50%;
  transform: translateY(-50%);
  color: white;
  max-width: 400px;
}

.carousel-content h2 {
  font-size: 36px;
  margin-bottom: 10px;
  font-weight: bold;
}

.carousel-content p {
  font-size: 18px;
  margin-bottom: 20px;
}

.carousel-btn {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.carousel-btn:hover {
  background-color: #45a049;
}

.carousel-indicators {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
}

.indicator.active {
  background-color: white;
  width: 30px;
  border-radius: 6px;
}

/* 分类标签 */
.categories {
  max-width: 1200px;
  margin: 0 auto 40px;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
  min-width: 80px;
}

.category-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.category-item.active {
  background-color: #4CAF50;
  color: white;
}

.category-item.active span {
  color: white;
}

.category-icon {
  font-size: 24px;
}

.category-item span {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

/* 活动列表 */
.activity-section {
  max-width: 1200px;
  margin: 0 auto 40px;
  padding: 0 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 24px;
  color: #333;
  font-weight: bold;
}

.create-btn {
  background-color: #4CAF50;
  color: white;
  text-decoration: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 14px;
  transition: background-color 0.3s ease;
}

.create-btn:hover {
  background-color: #45a049;
}

.activity-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.activity-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
}

.activity-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.activity-image {
  height: 200px;
  overflow: hidden;
}

.activity-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
  background-color: #f5f5f5;
}

.activity-card:hover .activity-image img {
  transform: scale(1.05);
}

.activity-content {
  padding: 20px;
}

.activity-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
  line-height: 1.4;
}

.activity-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.activity-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 15px;
}

.activity-type,
.activity-time,
.activity-location {
  font-size: 14px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 5px;
}

.activity-type::before {
  content: "🏷️";
  font-size: 12px;
}

.activity-time::before {
  content: "⏰";
  font-size: 12px;
}

.activity-location::before {
  content: "📍";
  font-size: 12px;
}

.activity-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.activity-status {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  background-color: #f5f5f5;
  color: #666;
}

.activity-participants {
  font-size: 14px;
  color: #666;
}

.activity-detail-btn {
  background-color: #4CAF50;
  color: white;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  transition: background-color 0.3s ease;
}

.activity-detail-btn:hover {
  background-color: #45a049;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-container {
    padding: 0 15px;
  }
  
  .navbar-left {
    gap: 15px;
  }
  
  .navbar-menu {
    display: none;
  }
  
  .navbar-center {
    max-width: 200px;
    margin: 0 15px;
  }
  
  .navbar-right .nav-btn:not(.login-btn) {
    display: none;
  }
  
  .carousel {
    height: 300px;
  }
  
  .carousel-content h2 {
    font-size: 24px;
  }
  
  .carousel-content p {
    font-size: 16px;
  }
  
  .categories {
    padding: 0 15px;
    gap: 10px;
  }
  
  .category-item {
    min-width: 70px;
    padding: 15px;
  }
  
  .activity-section {
    padding: 0 15px;
  }
  
  .activity-list {
    grid-template-columns: 1fr;
  }
}
</style>