<template>
  <div class="activity-detail">
    <!-- 导航栏 -->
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
            <router-link to="/" class="menu-item">首页</router-link>
            <span class="menu-item" @click="checkLoginAndNavigate('/create')">发起活动</span>
            <span class="menu-item" @click="checkLoginAndNavigate('/my-activities')">我发起的活动</span>
            <span class="menu-item" @click="checkLoginAndNavigate('/profile')">个人中心</span>
          </div>
        </div>
        <div class="navbar-right">
          <button @click="logout" class="nav-btn logout-btn" v-if="isLoggedIn">退出</button>
          <router-link v-else to="/auth" class="nav-btn login-btn">登录/注册</router-link>
        </div>
      </div>
    </nav>

    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="error" class="error">
      <p>{{ error }}</p>
      <button @click="fetchActivity" class="btn">重试</button>
    </div>
    <div v-else-if="activity" class="activity-detail-container">
      <!-- 活动头部 -->
      <div class="activity-header">
        <div class="activity-banner">
            <img :src="activity.type === '体育健身' && activity.sportType ? getSportImage(activity.sportType) : getActivityImage(activity.type)" :alt="activity.title">
            <div class="banner-overlay">
              <h1 class="activity-title">{{ activity.title }}</h1>
              <p class="activity-subtitle">{{ activity.type }} · {{ getActivityStatus(activity) }}</p>
            </div>
          </div>
      </div>

      <!-- 活动信息 -->
      <div class="activity-info-section">
        <div class="info-container">
          <div class="info-left">
            <div class="info-item">
              <div class="info-icon">⏰</div>
              <div class="info-content">
                <h3>活动时间</h3>
                <p>{{ formatDate(activity.startTime) }}</p>
                <p v-if="activity.endTime">至 {{ formatDate(activity.endTime) }}</p>
              </div>
            </div>
            <div class="info-item">
              <div class="info-icon">📍</div>
              <div class="info-content">
                <h3>活动地点</h3>
                <p>{{ activity.location }}</p>
              </div>
            </div>
            <div class="info-item">
            <div class="info-icon">👥</div>
            <div class="info-content">
              <h3>参与人数</h3>
              <p>{{ activity.participants.length }}/{{ activity.maxParticipants }}</p>
            </div>
          </div>
          <div class="info-item">
            <div class="info-icon">💰</div>
            <div class="info-content">
              <h3>活动费用</h3>
              <p>{{ activity.fee ? '¥' + activity.fee.toFixed(2) : '免费' }}</p>
            </div>
          </div>
            <div class="info-item">
              <div class="info-icon">👤</div>
              <div class="info-content">
                <h3>组织者</h3>
                <p>{{ activity.organizer ? activity.organizer.name : '未知' }}</p>
              </div>
            </div>
          </div>
          <div class="info-right">
            <div class="action-card">
              <div class="action-price">
                <span class="price-label">活动费用</span>
                <span class="price-value">{{ activity.fee ? '¥' + activity.fee.toFixed(2) : '免费' }}</span>
              </div>
              <button v-if="!isParticipant" @click="joinActivity" class="action-btn join-btn">立即报名</button>
              <button v-else @click="leaveActivity" class="action-btn leave-btn">取消报名</button>
              <div class="action-tips">
                <p>• 报名后请准时参加</p>
                <p>• 如有疑问请联系组织者</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 活动详情 -->
      <div class="activity-content-section">
        <div class="content-container">
          <h2>活动详情</h2>
          <div class="activity-description">
            {{ activity.description }}
          </div>
        </div>
      </div>

      <!-- 参与者列表 -->
      <div class="participants-section">
        <div class="content-container">
          <h2>参与者</h2>
          <div class="participants-list">
            <div v-for="participant in activity.participants" :key="participant._id" class="participant-item">
              <div class="participant-avatar">
                <span>{{ participant.name.charAt(0) }}</span>
              </div>
              <div class="participant-info">
                <h3>{{ participant.name }}</h3>
                <p>{{ participant.studentId }}</p>
              </div>
            </div>
            <div v-if="activity.participants.length === 0" class="no-participants">
              <p>暂无参与者</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="error">
      <p>活动不存在</p>
      <router-link to="/" class="btn">返回首页</router-link>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'ActivityDetail',
  data() {
    return {
      activity: null,
      loading: true,
      error: null
    };
  },
  computed: {
    currentUserId() {
      const user = localStorage.getItem('user');
      if (!user) return null;
      try {
        const userData = JSON.parse(user);
        return userData._id;
      } catch (error) {
        return null;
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
    isParticipant() {
      if (!this.activity || !this.activity.participants || !this.currentUserId) return false;
      return this.activity.participants.some(p => {
        // 处理p._id可能是ObjectId对象或字符串的情况
        const participantId = typeof p._id === 'object' ? p._id.toString() : p._id;
        return participantId === this.currentUserId;
      });
    }
  },

  mounted() {
    this.fetchActivity();
  },
  methods: {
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
    async fetchActivity() {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.get(`/api/activities/${this.$route.params.id}`);
        this.activity = response.data;
      } catch (error) {
        console.error('获取活动详情失败:', error);
        this.error = '获取活动详情失败，请重试';
      } finally {
        this.loading = false;
      }
    },
    async joinActivity() {
      if (!this.currentUserId) {
        alert('请先登录');
        this.$router.push('/auth');
        return;
      }
      try {
        const response = await axios.post(`/api/activities/${this.$route.params.id}/join`, {
          userId: this.currentUserId
        });
        this.activity = response.data;
        alert('报名成功');
      } catch (error) {
        console.error('报名失败:', error);
        if (error.response && error.response.data) {
          alert('报名失败: ' + error.response.data.message);
        } else {
          alert('报名失败，请重试');
        }
      }
    },
    async leaveActivity() {
      if (!this.currentUserId) {
        alert('请先登录');
        this.$router.push('/auth');
        return;
      }
      try {
        const response = await axios.post(`/api/activities/${this.$route.params.id}/leave`, {
          userId: this.currentUserId
        });
        this.activity = response.data;
        alert('取消报名成功');
      } catch (error) {
        console.error('取消报名失败:', error);
        if (error.response && error.response.data) {
          alert('取消报名失败: ' + error.response.data.message);
        } else {
          alert('取消报名失败，请重试');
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

/* 加载和错误状态 */
.loading {
  text-align: center;
  padding: 100px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin: 40px auto;
  max-width: 800px;
  font-size: 18px;
  color: #666;
}

.error {
  text-align: center;
  padding: 100px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin: 40px auto;
  max-width: 800px;
}

.error p {
  margin-bottom: 20px;
  color: #f44336;
  font-size: 18px;
}

.error .btn {
  background-color: #4CAF50;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  text-decoration: none;
  display: inline-block;
  transition: background-color 0.3s ease;
}

.error .btn:hover {
  background-color: #45a049;
}

/* 活动详情容器 */
.activity-detail-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* 活动头部 */
.activity-header {
  margin-bottom: 40px;
}

.activity-banner {
  position: relative;
  height: 400px;
  overflow: hidden;
  border-radius: 8px;
}

.activity-banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.banner-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  padding: 40px;
  color: white;
}

.activity-title {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 10px;
}

.activity-subtitle {
  font-size: 18px;
  opacity: 0.9;
}

/* 活动信息 */
.activity-info-section {
  margin-bottom: 40px;
}

.info-container {
  display: flex;
  gap: 40px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.info-left {
  flex: 1;
}

.info-item {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  align-items: flex-start;
}

.info-icon {
  font-size: 24px;
  min-width: 30px;
}

.info-content h3 {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.info-content p {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.info-right {
  width: 300px;
  flex-shrink: 0;
}

.action-card {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 25px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.action-price {
  margin-bottom: 20px;
  text-align: center;
}

.price-label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
}

.price-value {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: #4CAF50;
}

.action-btn {
  width: 100%;
  padding: 15px;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 15px;
}

.join-btn {
  background-color: #4CAF50;
  color: white;
}

.join-btn:hover {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(76, 175, 80, 0.3);
}

.leave-btn {
  background-color: #f44336;
  color: white;
}

.leave-btn:hover {
  background-color: #d32f2f;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(244, 67, 54, 0.3);
}

.action-tips {
  margin-top: 20px;
}

.action-tips p {
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
}

/* 活动详情 */
.activity-content-section {
  margin-bottom: 40px;
}

.content-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.content-container h2 {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.activity-description {
  font-size: 14px;
  line-height: 1.6;
  color: #666;
}

/* 参与者列表 */
.participants-section {
  margin-bottom: 40px;
}

.participants-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.participant-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.participant-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.participant-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #4CAF50;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
}

.participant-info h3 {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 2px;
}

.participant-info p {
  font-size: 12px;
  color: #666;
  margin: 0;
}

.no-participants {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
  color: #666;
  background-color: #f9f9f9;
  border-radius: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-container {
    padding: 0 15px;
  }
  
  .activity-detail-container {
    padding: 0 15px;
  }
  
  .activity-banner {
    height: 250px;
  }
  
  .banner-overlay {
    padding: 20px;
  }
  
  .activity-title {
    font-size: 24px;
  }
  
  .info-container {
    flex-direction: column;
    padding: 20px;
  }
  
  .info-right {
    width: 100%;
  }
  
  .content-container {
    padding: 20px;
  }
  
  .participants-list {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
</style>