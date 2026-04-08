let currentTemp = 0
let isCelsius = true

updateTime()
setInterval(updateTime,1000)

function updateTime(){

let now = new Date()

document.getElementById("dateTime").innerText =
now.toDateString()+" | "+now.toLocaleTimeString()

}

function getWeather(){

let city=document.getElementById("cityInput").value

fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`)
.then(res=>res.json())
.then(data=>{

if(!data.results){
alert("City not found")
return
}

let lat=data.results[0].latitude
let lon=data.results[0].longitude

document.getElementById("cityName").innerText=data.results[0].name

saveHistory(city)

fetchWeather(lat,lon)

})

}

function fetchWeather(lat,lon){

fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`)
.then(res=>res.json())
.then(data=>{

currentTemp=data.current_weather.temperature

updateTemperature()

document.getElementById("wind").innerText =
"Wind: "+data.current_weather.windspeed+" km/h"

setBackground(currentTemp)

showForecast(data)

})

}

function updateTemperature(){

let temp=currentTemp

if(!isCelsius){
temp=(temp*9/5)+32
}

document.getElementById("temperature").innerText=
temp.toFixed(1)+(isCelsius?" °C":" °F")

}

document.getElementById("tempToggle").addEventListener("change",function(){

isCelsius=!this.checked
updateTemperature()

})

function setBackground(temp){

let body=document.getElementById("body")

if(temp<10){
body.style.background="linear-gradient(135deg,#00c6ff,#0072ff)"
}
else if(temp<25){
body.style.background="linear-gradient(135deg,#56ccf2,#2f80ed)"
}
else{
body.style.background="linear-gradient(135deg,#f2994a,#f2c94c)"
}

}

function showForecast(data){

let forecast=document.getElementById("forecast")

forecast.innerHTML=""

for(let i=0;i<5;i++){

let day=new Date(data.daily.time[i])
.toLocaleDateString('en',{weekday:'short'})

forecast.innerHTML+=`

<div class="card">
<p>${day}</p>
<p>${data.daily.temperature_2m_max[i]}°</p>
</div>

`

}

}

document.getElementById("darkToggle").addEventListener("change",function(){

document.body.classList.toggle("dark")

})


// LOCATION WEATHER WITH CITY NAMEE

document.getElementById("locationBtn").addEventListener("click",()=>{

navigator.geolocation.getCurrentPosition(async pos=>{

let lat=pos.coords.latitude
let lon=pos.coords.longitude

try{

let res=await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`)
let data=await res.json()

let city =
data.address.city ||
data.address.town ||
data.address.village ||
data.address.state ||
"Your Location"

document.getElementById("cityName").innerText=city

saveHistory(city)

}
catch{
document.getElementById("cityName").innerText="Your Location"
}

fetchWeather(lat,lon)

})

})

function saveHistory(city){

let history=JSON.parse(localStorage.getItem("history"))||[]

history.push(city)

localStorage.setItem("history",JSON.stringify(history))

loadHistory()

}

function loadHistory(){

let history=JSON.parse(localStorage.getItem("history"))||[]

let container=document.getElementById("history")

container.innerHTML=""

history.slice(-5).forEach(city=>{

container.innerHTML+=`<p>${city}</p>`

})

}

loadHistory()



function clearHistory(){

localStorage.removeItem("history")

document.getElementById("history").innerHTML=""

}