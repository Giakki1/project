<template>
  <div class="register">
    <h2>用户注册</h2>
    <form @submit.prevent="register" class="card">
      <div>
        <label for="name">姓名</label>
        <input type="text" id="name" v-model="user.name" required>
      </div>
      <div>
        <label for="studentId">学号</label>
        <input type="text" id="studentId" v-model="user.studentId" required>
      </div>
      <div>
        <label for="email">邮箱</label>
        <input type="email" id="email" v-model="user.email" required>
      </div>
      <div>
        <label for="password">密码</label>
        <input type="password" id="password" v-model="user.password" required>
      </div>
      <button type="submit" class="btn">注册</button>
      <p class="login-link">已有账号？<router-link to="/login">立即登录</router-link></p>
    </form>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'Register',
  data() {
    return {
      user: {
        name: '',
        studentId: '',
        email: '',
        password: ''
      }
    };
  },
  methods: {
    async register() {
      try {
        await axios.post('/api/users/register', this.user);
        this.$router.push('/login');
      } catch (error) {
        console.error('注册失败:', error);
        alert('注册失败，请检查信息');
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

.login-link {
  margin-top: 15px;
  text-align: center;
}
</style>