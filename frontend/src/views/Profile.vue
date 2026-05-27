<template>
  <div class="profile">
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
            <span class="menu-item active">个人中心</span>
          </div>
        </div>
        <div class="navbar-right">
          <button @click="logout" class="nav-btn logout-btn">退出</button>
        </div>
      </div>
    </nav>
    <div class="container">
      <h2>个人中心</h2>
    <div class="profile-card card">
      <h3>基本信息</h3>
      <form @submit.prevent="updateProfile">
        <div>
          <label for="name">姓名</label>
          <input type="text" id="name" v-model="user.name" required>
        </div>
        <div>
          <label for="studentId">学号</label>
          <input type="text" id="studentId" v-model="user.studentId" disabled>
        </div>
        <div>
          <label for="email">邮箱</label>
          <input type="email" id="email" v-model="user.email" required>
        </div>
        <button type="submit" class="btn">更新信息</button>
      </form>
    </div>
    
    <div class="password-card card">
      <h3>修改密码</h3>
      <form @submit.prevent="changePassword">
        <div>
          <label for="oldPassword">旧密码</label>
          <input type="password" id="oldPassword" v-model="passwordForm.oldPassword" required>
        </div>
        <div>
          <label for="newPassword">新密码</label>
          <input 
            type="password" 
            id="newPassword" 
            v-model="passwordForm.newPassword" 
            required
            @input="checkPasswordStrength"
            @focus="showPasswordStrength = true"
            @blur="showPasswordStrength = false"
          >
          <div v-if="showPasswordStrength" class="password-strength">
            <div class="strength-bar">
              <div 
                class="strength-indicator" 
                :class="passwordStrengthClass"
              ></div>
            </div>
            <div class="strength-text">{{ passwordStrengthText }}</div>
            <div class="strength-requirements">
              <p :class="{ 'requirement-met': hasUpperCase }">需要包含大写字母</p>
              <p :class="{ 'requirement-met': hasLowerCase }">需要包含小写字母</p>
              <p :class="{ 'requirement-met': hasNumber }">需要包含数字</p>
              <p :class="{ 'requirement-met': hasSymbol }">需要包含特殊符号</p>
              <p :class="{ 'requirement-met': isPasswordLength }">密码长度至少8位</p>
            </div>
          </div>
        </div>
        <div>
          <label for="confirmPassword">确认新密码</label>
          <input type="password" id="confirmPassword" v-model="passwordForm.confirmPassword" required>
          <p v-if="passwordForm.newPassword && passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword" class="error-message">
            两次输入的密码不一致
          </p>
        </div>
        <button type="submit" class="btn" :disabled="!isPasswordValid || passwordForm.newPassword !== passwordForm.confirmPassword">修改密码</button>
      </form>
    </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'Profile',
  data() {
    return {
      user: {
        name: '',
        studentId: '',
        email: ''
      },
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      showPasswordStrength: false,
      hasUpperCase: false,
      hasLowerCase: false,
      hasNumber: false,
      hasSymbol: false,
      isPasswordLength: false
    };
  },
  computed: {
    isPasswordValid() {
      return this.hasUpperCase && this.hasLowerCase && this.hasNumber && this.hasSymbol && this.isPasswordLength;
    },
    passwordStrengthClass() {
      const strength = this.calculatePasswordStrength();
      if (strength === 0) return 'strength-0';
      if (strength === 1) return 'strength-1';
      if (strength === 2) return 'strength-2';
      if (strength === 3) return 'strength-3';
      return 'strength-4';
    },
    passwordStrengthText() {
      const strength = this.calculatePasswordStrength();
      switch (strength) {
        case 0:
          return '密码强度：弱';
        case 1:
          return '密码强度：较弱';
        case 2:
          return '密码强度：中等';
        case 3:
          return '密码强度：强';
        case 4:
          return '密码强度：很强';
        default:
          return '密码强度：弱';
      }
    }
  },
  mounted() {
    this.loadUserInfo();
  },
  methods: {
    async loadUserInfo() {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const userData = JSON.parse(userStr);
          this.user = userData;
        } catch (error) {
          console.error('解析用户信息失败:', error);
        }
      }
    },
    async updateProfile() {
      try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const userData = JSON.parse(userStr);
          await axios.put(`/api/users/${userData._id}`, this.user);
          localStorage.setItem('user', JSON.stringify(this.user));
          alert('个人信息更新成功');
        }
      } catch (error) {
        console.error('更新个人信息失败:', error);
        alert('更新个人信息失败，请重试');
      }
    },
    async changePassword() {
      try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const userData = JSON.parse(userStr);
          await axios.post(`/api/users/${userData._id}/change-password`, {
            oldPassword: this.passwordForm.oldPassword,
            newPassword: this.passwordForm.newPassword
          });
          alert('密码修改成功，请重新登录');
          localStorage.removeItem('user');
          this.$router.push('/auth');
        }
      } catch (error) {
        console.error('修改密码失败:', error);
        if (error.response && error.response.data) {
          alert('修改密码失败: ' + error.response.data.message);
        } else {
          alert('修改密码失败，请重试');
        }
      }
    },
    calculatePasswordStrength() {
      let strength = 0;
      if (this.hasUpperCase) strength++;
      if (this.hasLowerCase) strength++;
      if (this.hasNumber) strength++;
      if (this.hasSymbol) strength++;
      if (this.isPasswordLength) strength++;
      return strength;
    },
    checkPasswordStrength() {
      const password = this.passwordForm.newPassword;
      this.hasUpperCase = /[A-Z]/.test(password);
      this.hasLowerCase = /[a-z]/.test(password);
      this.hasNumber = /\d/.test(password);
      this.hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
      this.isPasswordLength = password.length >= 8;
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

.profile {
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

.profile-card,
.password-card {
  margin-bottom: 30px;
  padding: 30px;
}

h3 {
  margin-bottom: 20px;
  color: #333;
}

form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

form div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

form label {
  font-weight: bold;
  color: #555;
}

form input {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

form input:focus {
  outline: none;
  border-color: #4CAF50;
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.1);
}

form input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}

.error-message {
  color: #f44336;
  font-size: 12px;
  margin: 0;
}

.password-strength {
  margin-top: 10px;
  padding: 15px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.strength-bar {
  height: 8px;
  background-color: #ddd;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 10px;
}

.strength-indicator {
  height: 100%;
  transition: width 0.3s ease;
  border-radius: 4px;
}

.strength-0 {
  width: 0%;
  background-color: #f44336;
}

.strength-1 {
  width: 20%;
  background-color: #f44336;
}

.strength-2 {
  width: 40%;
  background-color: #ff9800;
}

.strength-3 {
  width: 60%;
  background-color: #4caf50;
}

.strength-4 {
  width: 100%;
  background-color: #4caf50;
}

.strength-text {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}

.strength-requirements {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.strength-requirements p {
  font-size: 12px;
  margin: 0;
  color: #f44336;
}

.strength-requirements p.requirement-met {
  color: #4caf50;
  text-decoration: line-through;
}

.btn {
  align-self: flex-start;
  padding: 12px 24px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.3s ease;
}

.btn:hover {
  background-color: #45a049;
}

.btn:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}
</style>