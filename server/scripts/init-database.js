#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function initializeDatabase() {
  console.log('🚀 开始初始化LearnFlow数据库...');
  
  const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  };
  
  const dbName = process.env.DB_NAME || 'learnflow';
  
  try {
    const connection = await mysql.createConnection(dbConfig);
    console.log('✅ 数据库连接成功');
    
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`✅ 数据库 ${dbName} 创建成功`);
    
    await connection.execute(`USE ${dbName}`);
    
    const sqlFilePath = path.join(__dirname, '../schema.sql');
    const sqlScript = fs.readFileSync(sqlFilePath, 'utf8');
    
    const statements = sqlScript.split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    console.log(`📝 开始执行 ${statements.length} 条SQL语句...`);
    
    for (let i = 0; i < statements.length; i++) {
      try {
        await connection.execute(statements[i] + ';');
      } catch (e) {
        if (!e.message.includes('already exists')) {
          throw e;
        }
      }
    }
    
    console.log('✅ 数据库初始化完成！');
    console.log('📊 已创建以下表：');
    console.log('   - users (用户表)');
    console.log('   - device_sessions (设备会话表)');
    console.log('   - skill_trees (技能树表)');
    console.log('   - learning_records (学习记录表)');
    console.log('   - popular_domains (热门领域表)');
    console.log('   - monsters (怪兽表)');
    console.log('   - monster_messages (怪兽消息表)');
    console.log('   - domains (学习领域表)');
    console.log('   - node_progress (节点进度表)');
    console.log('   - study_records (学习记录表)');
    console.log('   - notes (笔记表)');
    console.log('   - rewards (奖励表)');
    
    await connection.end();
    console.log('🔌 数据库连接已关闭');
    
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message);
    process.exit(1);
  }
}

initializeDatabase();