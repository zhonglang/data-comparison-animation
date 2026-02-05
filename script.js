// 全局变量
let chart;
let data = {};
let provinces = [];
let currentProvince1 = '';
let currentProvince2 = '';
let animationRunning = false;
let videoRecording = false;
let mediaRecorder;
let recordedChunks = [];

// 初始化页面
function init() {
    // 设置默认数据
    const defaultData = {
        "广东省": {
            "深圳市": 38731.80,
            "广州市": 32039.46,
            "佛山市": 13157.35,
            "东莞市": 12760.20,
            "惠州市": 6363.66,
            "珠海市": 4573.10,
            "江门市": 4293.91,
            "中山市": 4260.56,
            "茂名市": 4106.40,
            "湛江市": 3952.94,
            "汕头市": 3023.83,
            "肇庆市": 2974.84,
            "揭阳市": 2553.75,
            "清远市": 2317.47,
            "韶关市": 1800.00,
            "梅州市": 1583.23,
            "潮州市": 1452.17,
            "河源市": 1350.00,
            "汕尾市": 1400.00,
            "云浮市": 1200.00
        },
        "江苏省": {
            "苏州市": 27695.10,
            "南京市": 19428.78,
            "无锡市": 16773.94,
            "南通市": 12801.50,
            "常州市": 11158.70,
            "徐州市": 9957.22,
            "盐城市": 8045.30,
            "扬州市": 8056.75,
            "泰州市": 7255.27,
            "镇江市": 5736.78,
            "淮安市": 5630.11,
            "连云港市": 4830.94,
            "宿迁市": 5026.60
        }
    };
    
    // 将默认数据填充到输入框
    document.getElementById('dataInput').value = JSON.stringify(defaultData, null, 2);
    
    // 事件监听器
    document.getElementById('loadData').addEventListener('click', loadData);
    document.getElementById('playAnimation').addEventListener('click', playAnimation);
    document.getElementById('exportVideo').addEventListener('click', exportVideo);
    document.getElementById('provinceSelect1').addEventListener('change', onProvinceChange1);
    document.getElementById('provinceSelect2').addEventListener('change', onProvinceChange2);
    
    // 初始加载默认数据
    loadDefaultData();
}

// 加载默认数据
function loadDefaultData() {
    const defaultData = {
        "广东省": {
            "深圳市": 38731.80,
            "广州市": 32039.46,
            "佛山市": 13157.35,
            "东莞市": 12760.20,
            "惠州市": 6363.66,
            "珠海市": 4573.10,
            "江门市": 4293.91,
            "中山市": 4260.56,
            "茂名市": 4106.40,
            "湛江市": 3952.94,
            "汕头市": 3023.83,
            "肇庆市": 2974.84,
            "揭阳市": 2553.75,
            "清远市": 2317.47,
            "韶关市": 1800.00,
            "梅州市": 1583.23,
            "潮州市": 1452.17,
            "河源市": 1350.00,
            "汕尾市": 1400.00,
            "云浮市": 1200.00
        },
        "江苏省": {
            "苏州市": 27695.10,
            "南京市": 19428.78,
            "无锡市": 16773.94,
            "南通市": 12801.50,
            "常州市": 11158.70,
            "徐州市": 9957.22,
            "盐城市": 8045.30,
            "扬州市": 8056.75,
            "泰州市": 7255.27,
            "镇江市": 5736.78,
            "淮安市": 5630.11,
            "连云港市": 4830.94,
            "宿迁市": 5026.60
        }
    };
    
    processData(defaultData);
}

// 加载用户输入的数据
function loadData() {
    const input = document.getElementById('dataInput').value;
    try {
        const parsedData = JSON.parse(input);
        processData(parsedData);
        updateStatus('数据加载成功！');
    } catch (error) {
        updateStatus('数据格式错误，请检查JSON格式！');
        console.error('数据解析错误:', error);
    }
}

// 处理数据
function processData(parsedData) {
    data = parsedData;
    provinces = Object.keys(data);
    
    // 更新两个省份选择器
    const provinceSelect1 = document.getElementById('provinceSelect1');
    const provinceSelect2 = document.getElementById('provinceSelect2');
    
    provinceSelect1.innerHTML = '<option value="">选择省份1</option>';
    provinceSelect2.innerHTML = '<option value="">选择省份2</option>';
    
    provinces.forEach(province => {
        const option1 = document.createElement('option');
        option1.value = province;
        option1.textContent = province;
        provinceSelect1.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = province;
        option2.textContent = province;
        provinceSelect2.appendChild(option2);
    });
    
    // 启用按钮
    document.getElementById('playAnimation').disabled = false;
    document.getElementById('exportVideo').disabled = false;
}

// 省份1选择变化
function onProvinceChange1() {
    currentProvince1 = document.getElementById('provinceSelect1').value;
    updateCombinedStatus();
    updateChart();
}

// 省份2选择变化
function onProvinceChange2() {
    currentProvince2 = document.getElementById('provinceSelect2').value;
    updateCombinedStatus();
    updateChart();
}

// 更新组合状态
function updateCombinedStatus() {
    if (currentProvince1 && currentProvince2) {
        updateStatus(`已选择 ${currentProvince1} 和 ${currentProvince2}`);
    } else if (currentProvince1) {
        updateStatus(`已选择 ${currentProvince1}，请选择第二个省份`);
    } else if (currentProvince2) {
        updateStatus(`已选择 ${currentProvince2}，请选择第一个省份`);
    } else {
        updateStatus('请选择两个省份进行对比');
    }
}

// 更新图表
function updateChart() {
    const ctx = document.getElementById('chartCanvas').getContext('2d');
    
    // 销毁旧图表
    if (chart) {
        chart.destroy();
    }
    
    // 处理两个省份的对比
    if (currentProvince1 && currentProvince2 && data[currentProvince1] && data[currentProvince2]) {
        // 处理省份1数据（从高到低排序）
        const cityData1 = data[currentProvince1];
        const sortedCities1 = Object.entries(cityData1)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10); // 只显示前10个城市
        
        const cities1 = sortedCities1.map(([city]) => city);
        const values1 = sortedCities1.map(([, value]) => value);
        
        // 处理省份2数据（从高到低排序）
        const cityData2 = data[currentProvince2];
        const sortedCities2 = Object.entries(cityData2)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10); // 只显示前10个城市
        
        const cities2 = sortedCities2.map(([city]) => city);
        const values2 = sortedCities2.map(([, value]) => value);
        
        // 创建对比图表
        chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: cities1, // 使用省份1的城市作为标签
                datasets: [{
                    label: `${currentProvince1}城市数据`,
                    data: values1,
                    backgroundColor: 'rgba(52, 152, 219, 0.7)',
                    borderColor: 'rgba(52, 152, 219, 1)',
                    borderWidth: 1
                }, {
                    label: `${currentProvince2}城市数据`,
                    data: values2,
                    backgroundColor: 'rgba(231, 76, 60, 0.7)',
                    borderColor: 'rgba(231, 76, 60, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y', // 水平柱状图
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 2000,
                    easing: 'easeOutQuart'
                },
                plugins: {
                    title: {
                        display: true,
                        text: `${currentProvince1} vs ${currentProvince2} 城市数据对比`,
                        font: {
                            size: 16
                        }
                    },
                    legend: {
                        display: true
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(0);
                            }
                        }
                    }
                }
            }
        });
    } 
    // 处理单个省份的情况
    else if (currentProvince1 && data[currentProvince1]) {
        // 处理数据（从高到低排序）
        const cityData = data[currentProvince1];
        const sortedCities = Object.entries(cityData)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10); // 只显示前10个城市
        
        const cities = sortedCities.map(([city]) => city);
        const values = sortedCities.map(([, value]) => value);
        
        // 创建单个省份图表
        chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: cities,
                datasets: [{
                    label: `${currentProvince1}城市数据`,
                    data: values,
                    backgroundColor: 'rgba(52, 152, 219, 0.7)',
                    borderColor: 'rgba(52, 152, 219, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y', // 水平柱状图
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 2000,
                    easing: 'easeOutQuart'
                },
                plugins: {
                    title: {
                        display: true,
                        text: `${currentProvince1}城市数据对比`,
                        font: {
                            size: 16
                        }
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(0);
                            }
                        }
                    }
                }
            }
        });
    }
    else if (currentProvince2 && data[currentProvince2]) {
        // 处理数据（从高到低排序）
        const cityData = data[currentProvince2];
        const sortedCities = Object.entries(cityData)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10); // 只显示前10个城市
        
        const cities = sortedCities.map(([city]) => city);
        const values = sortedCities.map(([, value]) => value);
        
        // 创建单个省份图表
        chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: cities,
                datasets: [{
                    label: `${currentProvince2}城市数据`,
                    data: values,
                    backgroundColor: 'rgba(231, 76, 60, 0.7)',
                    borderColor: 'rgba(231, 76, 60, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y', // 水平柱状图
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 2000,
                    easing: 'easeOutQuart'
                },
                plugins: {
                    title: {
                        display: true,
                        text: `${currentProvince2}城市数据对比`,
                        font: {
                            size: 16
                        }
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(0);
                            }
                        }
                    }
                }
            }
        });
    }
}

// 播放动画
function playAnimation() {
    if (!currentProvince1 || !currentProvince2) {
        updateStatus('请选择两个省份进行对比！');
        return;
    }
    
    animationRunning = true;
    updateStatus('动画播放中...');
    
    // 重新创建图表以触发动画
    updateChart();
    
    // 动画结束后更新状态
    setTimeout(() => {
        animationRunning = false;
        updateStatus('动画播放完成！');
    }, 2500);
}

// 导出视频
async function exportVideo() {
    if (!currentProvince1 || !currentProvince2) {
        updateStatus('请选择两个省份进行对比！');
        return;
    }
    
    updateStatus('正在准备导出视频...');
    
    try {
        // 确保图表已更新
        updateChart();
        
        // 等待图表渲染完成
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // 获取动画容器
        const animationContent = document.querySelector('.animation-content');
        
        // 创建视频流
        const stream = animationContent.captureStream(30);
        const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        const chunks = [];
        
        recorder.ondataavailable = e => chunks.push(e.data);
        recorder.onstop = e => exportVideoFromChunks(chunks);
        
        // 开始录制
        recorder.start();
        updateStatus('正在录制视频...');
        
        // 播放动画
        updateChart();
        
        // 录制3秒后停止
        setTimeout(() => {
            recorder.stop();
            updateStatus('视频录制完成，正在处理...');
        }, 3000);
        
    } catch (error) {
        updateStatus('视频导出失败，请重试！');
        console.error('视频导出错误:', error);
    }
}

// 从录制的块中导出视频
function exportVideoFromChunks(chunks) {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProvince1}_vs_${currentProvince2}_数据对比动画.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    updateStatus('视频导出成功！');
}

// 更新状态信息
function updateStatus(message) {
    document.getElementById('statusMessage').textContent = message;
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', init);