<template>
  <div class="login">
    <h2>用户登录</h2>
    <form @submit.prevent="login" class="card">
      <div>
        <label for="studentId">学号</label>
        <input type="text" id="studentId" v-model="user.studentId" required>
      </div>
      <div>
        <label for="password">密码</label>
        <input type="password" id="password" v-model="user.password" required>
      </div>
      <button type="submit" class="btn">登录</button>
      <p class="register-link">还没有账号？<router-link to="/register">立即注册</router-link></p>
    </form>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'Login',
  data() {
    return {
      user: {
        studentId: '',
        password: ''
      }
    };
  },
  methods: {
    async login() {
      try {
        const response = await axios.post('/api/users/login', this.user);
        localStorage.setItem('user', JSON.stringify(response.data));
        this.$router.push('/');
      } catch (error) {
        console.error('登录失败:', error);
        alert('用户名或密码错误');
      }
    }
  }
};
</script>

<style scoped>
form {
  max-width: 400px;
  margin: 0 auto;
}

form div {
  margin-bottom: 15px;
}

form label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.register-link {
  margin-top: 15px;
  text-align: center;
}
</style>