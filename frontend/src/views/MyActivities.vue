<template>
  <div class="my-activities">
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
            <router-link to="/" class="menu-item">首页</router-link>
            <span class="menu-item" @click="checkLoginAndNavigate('/create')">发起活动</span>
            <span class="menu-item active">我发起的活动</span>
            <span class="menu-item" @click="checkLoginAndNavigate('/profile')">个人中心</span>
          </div>
        </div>
        <div class="navbar-right">
          <button @click="logout" class="nav-btn logout-btn">退出</button>
        </div>
      </div>
    </nav>
    <div class="container">
      <h2>我发起的活动</h2>
      <div class="activity-list">
        <div v-for="activity in myActivities" :key="activity._id" class="activity-card">
          <div class="activity-image">
            <img :src="activity.type === '体育健身' && activity.sportType ? getSportImage(activity.sportType) : `https://neeko-copilot.bytedance.net/api/text2image?prompt=campus%20activity%20poster&size=1024x576`" :alt="activity.title">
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
              <div class="activity-actions">
                <router-link :to="`/activity/${activity._id}`" class="action-btn view-btn">查看详情</router-link>
                <button v-if="getActivityStatus(activity) === '未开始'" @click="editActivity(activity._id)" class="action-btn edit-btn">修改</button>
                <button @click="deleteActivity(activity._id)" class="action-btn delete-btn">删除</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-if="myActivities.length === 0" class="empty-state">
        <p>您还没有发起任何活动</p>
        <router-link to="/create" class="create-btn">发起活动</router-link>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'MyActivities',
  data() {
    return {
      myActivities: []
    };
  },
  computed: {
    currentUser() {
      const user = localStorage.getItem('user');
      console.log('localStorage中的用户信息:', user);
      if (!user) return null;
      try {
        const userData = JSON.parse(user);
        console.log('解析后的用户信息:', userData);
        return userData;
      } catch (error) {
        console.error('解析用户信息失败:', error);
        return null;
      }
    }
  },
  mounted() {
    this.fetchMyActivities();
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
    async fetchMyActivities() {
      console.log('开始获取我发起的活动');
      
      if (!this.currentUser) {
        console.log('当前用户未登录');
        this.$router.push('/auth');
        return;
      }
      
      console.log('当前用户ID:', this.currentUser._id);
      
      try {
        console.log('发送API请求获取活动列表');
        const response = await axios.get('/api/activities');
        console.log('API响应状态:', response.status);
        console.log('获取到的所有活动:', response.data);
        
        if (Array.isArray(response.data)) {
          console.log('活动数量:', response.data.length);
          
          this.myActivities = response.data.filter(activity => {
            // 处理organizer可能是对象或字符串的情况
            let organizerId = activity.organizer;
            if (typeof activity.organizer === 'object' && activity.organizer !== null) {
              organizerId = activity.organizer._id;
            }
            console.log('活动ID:', activity._id, '标题:', activity.title, '组织者ID:', organizerId, '是否匹配:', organizerId === this.currentUser._id);
            return organizerId === this.currentUser._id;
          });
          
          console.log('筛选后的活动:', this.myActivities);
          console.log('筛选后的活动数量:', this.myActivities.length);
        } else {
          console.error('API返回的数据不是数组:', response.data);
          this.myActivities = [];
        }
      } catch (error) {
        console.error('获取活动失败:', error);
        if (error.response) {
          console.error('错误响应:', error.response);
        } else if (error.request) {
          console.error('请求发送失败:', error.request);
        } else {
          console.error('错误信息:', error.message);
        }
      }
    },
    editActivity(activityId) {
      this.$router.push(`/edit-activity/${activityId}`);
    },
    async deleteActivity(activityId) {
      if (confirm('确定要删除这个活动吗？')) {
        try {
          await axios.delete(`/api/activities/${activityId}`);
          this.fetchMyActivities();
          alert('活动删除成功');
        } catch (error) {
          console.error('删除活动失败:', error);
          alert('删除活动失败');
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
      if (!this.currentUser) {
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

.my-activities {
  background-color: #f5f5f5;
  min-height: 100vh;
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

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.container h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
  font-size: 24px;
  font-weight: bold;
}

.activity-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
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
  object-fit: cover;
  transition: transform 0.3s ease;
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
  flex-direction: column;
  gap: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.activity-status {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  background-color: #f5f5f5;
  color: #666;
  align-self: flex-start;
}

.activity-participants {
  font-size: 14px;
  color: #666;
}

.activity-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.action-btn {
  flex: 1;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  text-align: center;
  transition: all 0.3s ease;
  cursor: pointer;
  border: none;
}

.view-btn {
  background-color: #4CAF50;
  color: white;
}

.view-btn:hover {
  background-color: #45a049;
}

.edit-btn {
  background-color: #2196F3;
  color: white;
}

.edit-btn:hover {
  background-color: #1976D2;
}

.delete-btn {
  background-color: #f44336;
  color: white;
}

.delete-btn:hover {
  background-color: #d32f2f;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.empty-state p {
  font-size: 16px;
  color: #666;
  margin-bottom: 20px;
}

.create-btn {
  background-color: #4CAF50;
  color: white;
  text-decoration: none;
  padding: 12px 24px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.3s ease;
}

.create-btn:hover {
  background-color: #45a049;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-container {
    padding: 0 15px;
  }
  
  .navbar-menu {
    display: none;
  }
  
  .container {
    padding: 20px 15px;
  }
  
  .activity-list {
    grid-template-columns: 1fr;
  }
  
  .activity-actions {
    flex-direction: column;
  }
}
</style>