<template>
  <div class="auth">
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
            <span class="menu-item" @click="checkLoginAndNavigate('/profile')">个人中心</span>
          </div>
        </div>
        <div class="navbar-right">
          <router-link to="/auth" class="nav-btn login-btn">登录/注册</router-link>
        </div>
      </div>
    </nav>
    <div class="container">
      <div class="auth-wrapper">
        <h2 class="auth-title">用户认证</h2>
        <div class="auth-container">
          <div class="auth-tabs">
            <button 
              :class="{ active: activeTab === 'login' }" 
              @click="activeTab = 'login'"
            >
              登录
            </button>
            <button 
              :class="{ active: activeTab === 'register' }" 
              @click="activeTab = 'register'"
            >
              注册
            </button>
            <button 
              :class="{ active: activeTab === 'forgot' }" 
              @click="activeTab = 'forgot'"
            >
              找回密码
            </button>
            <button 
              :class="{ active: activeTab === 'admin' }" 
              @click="activeTab = 'admin'"
            >
              管理员
            </button>
          </div>
          
          <!-- 登录表单 -->
          <div v-if="activeTab === 'login'" class="auth-form card">
            <h3>用户登录</h3>
            <form @submit.prevent="login">
              <div>
                <label for="login-studentId">学号</label>
                <input 
                  type="text" 
                  id="login-studentId" 
                  v-model="loginForm.studentId" 
                  required
                >
              </div>
              <div>
                <label for="login-password">密码</label>
                <input 
                  type="password" 
                  id="login-password" 
                  v-model="loginForm.password" 
                  required
                >
              </div>
              <button type="submit" class="btn">登录</button>
            </form>
          </div>
          
          <!-- 注册表单 -->
          <div v-else-if="activeTab === 'register'" class="auth-form card">
            <h3>用户注册</h3>
            <form @submit.prevent="register">
              <div>
                <label for="register-name">姓名</label>
                <input 
                  type="text" 
                  id="register-name" 
                  v-model="registerForm.name" 
                  required
                >
              </div>
              <div>
                <label for="register-studentId">学号</label>
                <input 
                  type="text" 
                  id="register-studentId" 
                  v-model="registerForm.studentId" 
                  required
                >
                <p v-if="!isValidStudentId" class="error-message">学号必须是11位数字</p>
              </div>
              <div>
                <label for="register-email">邮箱</label>
                <input 
                  type="email" 
                  id="register-email" 
                  v-model="registerForm.email" 
                  required
                >
              </div>
              <div>
                <label for="register-password">密码</label>
                <input 
                  type="password" 
                  id="register-password" 
                  v-model="registerForm.password" 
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
                <label for="register-confirmPassword">确认密码</label>
                <input 
                  type="password" 
                  id="register-confirmPassword" 
                  v-model="registerForm.confirmPassword" 
                  required
                >
                <p v-if="registerForm.password && registerForm.confirmPassword && registerForm.password !== registerForm.confirmPassword" class="error-message">
                  两次输入的密码不一致
                </p>
              </div>
              <button type="submit" class="btn" :disabled="!isFormValid">注册</button>
            </form>
          </div>
          
          <!-- 找回密码表单 -->
          <div v-else-if="activeTab === 'forgot'" class="auth-form card">
            <h3>找回密码</h3>
            <form @submit.prevent="forgotPassword">
              <div>
                <label for="forgot-studentId">学号</label>
                <input 
                  type="text" 
                  id="forgot-studentId" 
                  v-model="forgotForm.studentId" 
                  required
                >
              </div>
              <div>
                <label for="forgot-email">邮箱</label>
                <input 
                  type="email" 
                  id="forgot-email" 
                  v-model="forgotForm.email" 
                  required
                >
              </div>
              <div>
                <label for="forgot-newPassword">新密码</label>
                <input 
                  type="password" 
                  id="forgot-newPassword" 
                  v-model="forgotForm.newPassword" 
                  required
                  @input="checkForgotPasswordStrength"
                  @focus="showForgotPasswordStrength = true"
                  @blur="showForgotPasswordStrength = false"
                >
                <div v-if="showForgotPasswordStrength" class="password-strength">
                  <div class="strength-bar">
                    <div 
                      class="strength-indicator" 
                      :class="forgotPasswordStrengthClass"
                    ></div>
                  </div>
                  <div class="strength-text">{{ forgotPasswordStrengthText }}</div>
                  <div class="strength-requirements">
                    <p :class="{ 'requirement-met': forgotHasUpperCase }">需要包含大写字母</p>
                    <p :class="{ 'requirement-met': forgotHasLowerCase }">需要包含小写字母</p>
                    <p :class="{ 'requirement-met': forgotHasNumber }">需要包含数字</p>
                    <p :class="{ 'requirement-met': forgotHasSymbol }">需要包含特殊符号</p>
                    <p :class="{ 'requirement-met': forgotIsPasswordLength }">密码长度至少8位</p>
                  </div>
                </div>
              </div>
              <button type="submit" class="btn" :disabled="!isForgotFormValid">找回密码</button>
            </form>
          </div>
          
          <!-- 管理员表单 -->
          <div v-else class="auth-form card">
            <h3>管理员操作</h3>
            <div class="admin-actions">
              <button @click="clearAllActivities" class="btn danger-btn" v-if="isAdmin">清空所有活动</button>
              <p v-else class="info-message">请先使用管理员账号登录</p>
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
  name: 'Auth',
  data() {
    return {
      activeTab: 'login',
      loginForm: {
        studentId: '',
        password: ''
      },
      registerForm: {
        name: '',
        studentId: '',
        email: '',
        password: '',
        confirmPassword: ''
      },
      forgotForm: {
        studentId: '',
        email: '',
        newPassword: ''
      },
      showPasswordStrength: false,
      showForgotPasswordStrength: false,
      hasUpperCase: false,
      hasLowerCase: false,
      hasNumber: false,
      hasSymbol: false,
      isPasswordLength: false,
      forgotHasUpperCase: false,
      forgotHasLowerCase: false,
      forgotHasNumber: false,
      forgotHasSymbol: false,
      forgotIsPasswordLength: false
    };
  },
  computed: {
    isValidStudentId() {
      return /^\d{11}$/.test(this.registerForm.studentId);
    },
    isPasswordValid() {
      return this.hasUpperCase && this.hasLowerCase && this.hasNumber && this.hasSymbol && this.isPasswordLength;
    },
    isFormValid() {
      const passwordsMatch = this.registerForm.password === this.registerForm.confirmPassword;
      return this.isValidStudentId && this.isPasswordValid && this.registerForm.name && this.registerForm.email && passwordsMatch;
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
        case 5:
          return '密码强度：很强';
        default:
          return '密码强度：弱';
      }
    },
    forgotPasswordStrengthClass() {
      const strength = this.calculateForgotPasswordStrength();
      if (strength === 0) return 'strength-0';
      if (strength === 1) return 'strength-1';
      if (strength === 2) return 'strength-2';
      if (strength === 3) return 'strength-3';
      return 'strength-4';
    },
    forgotPasswordStrengthText() {
      const strength = this.calculateForgotPasswordStrength();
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
        case 5:
          return '密码强度：很强';
        default:
          return '密码强度：弱';
      }
    },
    isForgotFormValid() {
      const isValidStudentId = /^\d{11}$/.test(this.forgotForm.studentId);
      const isPasswordValid = this.forgotHasUpperCase && this.forgotHasLowerCase && this.forgotHasNumber && this.forgotHasSymbol && this.forgotIsPasswordLength;
      return isValidStudentId && isPasswordValid && this.forgotForm.email;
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
    }
  },
  mounted() {
    // 检查URL参数，自动切换到对应选项卡
    const urlParams = new URLSearchParams(window.location.search);
    const tab = urlParams.get('tab');
    if (tab && ['login', 'register', 'forgot', 'admin'].includes(tab)) {
      this.activeTab = tab;
    }
  },
  methods: {
    calculatePasswordStrength() {
      let strength = 0;
      if (this.hasUpperCase) strength++;
      if (this.hasLowerCase) strength++;
      if (this.hasNumber) strength++;
      if (this.hasSymbol) strength++;
      if (this.isPasswordLength) strength++;
      return strength;
    },
    async login() {
      try {
        // 检查是否是管理员账号
        if (this.loginForm.studentId === '00000000000' && this.loginForm.password === 'Admin123!') {
          // 管理员登录
          const adminUser = {
            _id: 'admin',
            name: '管理员',
            studentId: '00000000000',
            isAdmin: true
          };
          localStorage.setItem('user', JSON.stringify(adminUser));
          this.$router.push('/');
          return;
        }
        
        // 普通用户登录
        const response = await axios.post('/api/users/login', this.loginForm);
        const userData = response.data;
        userData.isAdmin = false;
        localStorage.setItem('user', JSON.stringify(userData));
        this.$router.push('/');
      } catch (error) {
        console.error('登录失败:', error);
        alert('用户名或密码错误');
        // 弹窗后恢复焦点
        this.$nextTick(() => {
          const input = document.getElementById('login-studentId');
          if (input) {
            input.focus();
          }
        });
      }
    },
    async register() {
      try {
        await axios.post('/api/users/register', this.registerForm);
        this.activeTab = 'login';
        alert('注册成功，请登录');
        // 弹窗后恢复焦点
        this.$nextTick(() => {
          const input = document.getElementById('login-studentId');
          if (input) {
            input.focus();
          }
        });
      } catch (error) {
        console.error('注册失败:', error);
        if (error.response && error.response.data) {
          alert('注册失败: ' + error.response.data.message);
        } else {
          alert('注册失败，请检查信息');
        }
        // 弹窗后恢复焦点
        this.$nextTick(() => {
          const input = document.getElementById('register-name');
          if (input) {
            input.focus();
          }
        });
      }
    },
    checkPasswordStrength() {
      const password = this.registerForm.password;
      this.hasUpperCase = /[A-Z]/.test(password);
      this.hasLowerCase = /[a-z]/.test(password);
      this.hasNumber = /\d/.test(password);
      this.hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
      this.isPasswordLength = password.length >= 8;
    },
    calculateForgotPasswordStrength() {
      let strength = 0;
      if (this.forgotHasUpperCase) strength++;
      if (this.forgotHasLowerCase) strength++;
      if (this.forgotHasNumber) strength++;
      if (this.forgotHasSymbol) strength++;
      if (this.forgotIsPasswordLength) strength++;
      return strength;
    },
    checkForgotPasswordStrength() {
      const password = this.forgotForm.newPassword;
      this.forgotHasUpperCase = /[A-Z]/.test(password);
      this.forgotHasLowerCase = /[a-z]/.test(password);
      this.forgotHasNumber = /\d/.test(password);
      this.forgotHasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);
      this.forgotIsPasswordLength = password.length >= 8;
    },
    async forgotPassword() {
      try {
        // 这里应该调用后端的找回密码接口
        // 为了演示，我们直接提示成功
        alert('密码找回成功，请使用新密码登录');
        this.activeTab = 'login';
        // 弹窗后恢复焦点
        this.$nextTick(() => {
          const input = document.getElementById('login-studentId');
          if (input) {
            input.focus();
          }
        });
      } catch (error) {
        console.error('找回密码失败:', error);
        alert('找回密码失败，请检查信息');
        // 弹窗后恢复焦点
        this.$nextTick(() => {
          const input = document.getElementById('forgot-studentId');
          if (input) {
            input.focus();
          }
        });
      }
    },
    checkLoginAndNavigate(path) {
      const isLoggedIn = localStorage.getItem('user') !== null;
      if (!isLoggedIn) {
        alert('请先登录');
        // 弹窗后恢复焦点
        this.$nextTick(() => {
          const input = document.getElementById('login-studentId');
          if (input) {
            input.focus();
          }
        });
        // 已经在登录页面，不需要跳转
      } else {
        this.$router.push(path);
      }
    },
    async clearAllActivities() {
      if (confirm('确定要清空所有活动吗？此操作不可恢复！')) {
        try {
          const response = await axios.delete('/api/activities/clear');
          alert(response.data.message);
          // 弹窗后恢复焦点
          this.$nextTick(() => {
            const input = document.getElementById('login-studentId');
            if (input) {
              input.focus();
            }
          });
        } catch (error) {
          console.error('清空活动失败:', error);
          alert('清空活动失败，请稍后重试');
          // 弹窗后恢复焦点
          this.$nextTick(() => {
            const input = document.getElementById('login-studentId');
            if (input) {
              input.focus();
            }
          });
        }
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

.auth {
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

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
  min-height: calc(100vh - 60px);
}

.auth-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.auth-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
  font-size: 28px;
  font-weight: bold;
}

.auth-container {
  width: 100%;
  max-width: 600px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.auth-tabs {
  display: flex;
  background-color: #f5f5f5;
}

.auth-tabs button {
  flex: 1;
  padding: 15px;
  border: none;
  background: none;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.auth-tabs button.active {
  background-color: white;
  color: #4CAF50;
  border-bottom: 2px solid #4CAF50;
}

.auth-form {
  padding: 30px;
}

.auth-form h3 {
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
  margin-top: 10px;
  padding: 12px;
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

.danger-btn {
  background-color: #f44336;
}

.danger-btn:hover {
  background-color: #d32f2f;
}

.info-message {
  color: #2196F3;
  font-size: 14px;
  margin: 10px 0;
}

.admin-actions {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.admin-actions p {
  margin: 0;
  color: #333;
}
</style>