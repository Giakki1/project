<template>
  <div class="edit-activity">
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
            <span class="menu-item" @click="checkLoginAndNavigate('/my-activities')">我发起的活动</span>
            <span class="menu-item" @click="checkLoginAndNavigate('/profile')">个人中心</span>
          </div>
        </div>
        <div class="navbar-right">
          <button @click="logout" class="nav-btn logout-btn">退出</button>
        </div>
      </div>
    </nav>
    <div class="container">
      <h2>修改活动</h2>
      <form @submit.prevent="updateActivity" class="card">
        <div class="form-group">
          <label for="title">活动标题</label>
          <input type="text" id="title" v-model="activity.title" required>
        </div>
        <div class="form-group">
          <label for="description">活动描述</label>
          <textarea id="description" v-model="activity.description" rows="4" required></textarea>
        </div>
        <div class="form-row">
          <div class="form-group half">
            <label for="type">活动类型</label>
            <div class="type-selector">
              <select id="type" v-model="activity.type" required @change="handleTypeChange">
                <option value="学习研讨">学习研讨</option>
                <option value="体育健身">体育健身</option>
                <option value="兴趣交流">兴趣交流</option>
                <option value="文化艺术">文化艺术</option>
                <option value="志愿服务">志愿服务</option>
                <option value="职业发展">职业发展</option>
                <option value="科技竞赛">科技竞赛</option>
                <option value="其他">其他</option>
              </select>
            </div>
          </div>
          <div class="form-group half" v-if="activity.type === '体育健身'">
            <label>选中的体育类型</label>
            <input type="text" v-model="activity.sportType" readonly placeholder="请选择体育类型">
          </div>
        </div>
        <!-- 体育类型滑动窗口 -->
        <div class="sports-modal" v-if="showSportsModal">
          <div class="modal-content">
            <h3>选择体育类型</h3>
            <div class="sports-list">
              <div 
                v-for="sport in sports" 
                :key="sport"
                class="sport-item"
                @click="selectSport(sport)"
              >
                {{ sport }}
              </div>
            </div>
            <button type="button" class="close-btn" @click="showSportsModal = false">关闭</button>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group half">
            <label for="startTime">开始时间</label>
            <input type="datetime-local" id="startTime" v-model="activity.startTime" required>
          </div>
          <div class="form-group half">
            <label for="endTime">结束时间</label>
            <input type="datetime-local" id="endTime" v-model="activity.endTime" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group half">
            <label for="location">活动地点</label>
            <input type="text" id="location" v-model="activity.location" required>
          </div>
          <div class="form-group half">
            <label for="maxParticipants">最大参与人数</label>
            <input type="number" id="maxParticipants" v-model="activity.maxParticipants" min="1" required>
          </div>
        </div>
        <div class="form-group">
          <label for="fee">活动费用</label>
          <input type="number" id="fee" v-model="activity.fee" min="0" step="1" placeholder="0">
        </div>
        <div class="form-actions">
          <button type="submit" class="btn save-btn">保存修改</button>
          <router-link to="/my-activities" class="btn cancel-btn">取消</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'EditActivity',
  data() {
    return {
      activity: {
        title: '',
        description: '',
        type: '学习研讨',
        sportType: '',
        startTime: '',
        endTime: '',
        location: '',
        maxParticipants: 50,
        fee: 0,
        organizer: ''
      },
      showSportsModal: false,
      sports: [
        '篮球', '足球', '羽毛球', '乒乓球', '网球', '排球',
        '游泳', '跑步', '健身', '瑜伽', '舞蹈', '武术',
        '攀岩', '骑行', '徒步', '其他'
      ]
    };
  },
  mounted() {
    this.fetchActivity();
  },
  methods: {
    async fetchActivity() {
      const activityId = this.$route.params.id;
      try {
        const response = await axios.get(`/api/activities/${activityId}`);
        this.activity = response.data;
        
        // 检查活动状态
        const status = this.getActivityStatus(this.activity);
        if (status !== '未开始') {
          alert('只能修改未开始的活动');
          this.$router.push('/my-activities');
        }
        
        // 检查是否是活动发起人
        const user = localStorage.getItem('user');
        if (user) {
          try {
            const userData = JSON.parse(user);
            if (this.activity.organizer !== userData._id) {
              alert('您不是此活动的发起人，无法修改');
              this.$router.push('/my-activities');
            }
          } catch (error) {
            console.error('获取用户信息失败:', error);
            this.$router.push('/auth');
          }
        } else {
          this.$router.push('/auth');
        }
      } catch (error) {
        console.error('获取活动信息失败:', error);
        this.$router.push('/my-activities');
      }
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
    handleTypeChange() {
      if (this.activity.type === '体育健身') {
        this.showSportsModal = true;
      } else {
        this.showSportsModal = false;
        this.activity.sportType = '';
      }
    },
    selectSport(sport) {
      this.activity.sportType = sport;
      this.showSportsModal = false;
    },
    async updateActivity() {
      const activityId = this.$route.params.id;
      try {
        await axios.put(`/api/activities/${activityId}`, this.activity);
        this.$router.push('/my-activities');
      } catch (error) {
        console.error('更新活动失败:', error);
        alert('更新活动失败');
      }
    },
    logout() {
      localStorage.removeItem('user');
      this.$router.push('/auth');
    },
    checkLoginAndNavigate(path) {
      const isLoggedIn = localStorage.getItem('user') !== null;
      if (!isLoggedIn) {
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

.edit-activity {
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

.card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 40px;
  max-width: 800px;
  margin: 0 auto;
}

.form-group {
  margin-bottom: 20px;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.form-group.half {
  flex: 1;
  margin-bottom: 0;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-group input[readonly] {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4CAF50;
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.1);
}

.form-group textarea {
  resize: vertical;
  min-height: 100px;
}

.type-selector {
  position: relative;
}

/* 体育类型滑动窗口 */
.sports-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  padding: 30px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
}

.modal-content h3 {
  margin-bottom: 20px;
  color: #333;
  font-size: 18px;
  font-weight: bold;
}

.sports-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}

.sport-item {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
}

.sport-item:hover {
  background-color: #f5f5f5;
  border-color: #4CAF50;
  color: #4CAF50;
}

.close-btn {
  width: 100%;
  padding: 12px;
  background-color: #f44336;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.close-btn:hover {
  background-color: #d32f2f;
}

.form-actions {
  display: flex;
  gap: 20px;
  margin-top: 30px;
}

.btn {
  flex: 1;
  padding: 15px;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  text-align: center;
}

.save-btn {
  background-color: #4CAF50;
  color: white;
}

.save-btn:hover {
  background-color: #45a049;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(76, 175, 80, 0.3);
}

.cancel-btn {
  background-color: #9e9e9e;
  color: white;
}

.cancel-btn:hover {
  background-color: #757575;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(158, 158, 158, 0.3);
}

/* 动画 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(30px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .edit-activity {
    padding: 20px 0;
  }
  
  .card {
    padding: 20px;
  }
  
  .form-row {
    flex-direction: column;
    gap: 20px;
  }
  
  .form-group.half {
    margin-bottom: 0;
  }
  
  .sports-list {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .form-actions {
    flex-direction: column;
  }
}
</style>