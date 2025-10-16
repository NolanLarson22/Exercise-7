function initialize() {
    // Navigate to the data entry page
    $(location).attr("href", "#pageData");
    var angleInput = document.getElementById("angle");
    angleInput.addEventListener("blur", validateAngle);

    var velocityInput = document.getElementById("velocity");
    velocityInput.addEventListener("blur", validateVelocity);
}

function validateAngle() {
    var angleInput = document.getElementById("angle"); 
    if (angleInput.value < 1 || angleInput.value > 90) {
        alert('Angle value must be between 1 and 90 degrees');
    }
}

function validateVelocity() {
    var velocityInput = document.getElementById("velocity");
    if (velocityInput.value < 1 || velocityInput.value > 299792458) {
        alert('Velocity must be between 1 and 299792458 m/s');
    }
}

function update() {
    var angle = document.getElementById("angle").value;
    var velocity = document.getElementById("velocity").value;
    if (angle < 1 || angle > 90 || velocity < 1 || velocity > 299792458) {
        alert('Please enter valid angle (1-90) and velocity (1-299792458).');
        return;
    }
    calculate(angle, velocity);
}

function calcDistance(horizontalVelocity, time) {
    var distance = horizontalVelocity * time;
    return distance;
}

function calcHeight(verticalVelocity, time) {
    var height = (verticalVelocity * time) - (0.5 * 9.81 * time * time);
    return height;
}

function calculate(angle, velocity) {
    var horizontalVelocity = velocity * Math.cos((angle * Math.PI) / 180);
    var verticalVelocity = velocity * Math.sin((angle * Math.PI) / 180);
    var tMaxHeight = verticalVelocity / 9.81;
    var tLanding = 2 * tMaxHeight;
    var heightArray = [];
    var distanceArray = [];
    var timeArray = [];

    let interval = tLanding < 2 ? 0.05 : tLanding < 20 ? 0.5 : 5;

    for (var time = 0; time <= tLanding + interval; time += interval) {
        timeArray.push(time);
        var height = calcHeight(verticalVelocity, time);
        if (height < 0) {
            height = 0;
        }
        heightArray.push(Math.round(height));
        var distance = calcDistance(horizontalVelocity, time);
        if (distance < 0) {
            distance = 0;
        }
        distanceArray.push(Math.round(distance));
    }

    console.log("heightArray:", heightArray);
    console.log("timeArray:", timeArray);

    $(document).off("pageshow", "#pageGraph"); 
    $(document).on("pageshow", "#pageGraph", function () {
        drawGraph(heightArray, timeArray);
        labelAxes();
        resizeGraph();
    });

    $(location).attr("href", "#pageGraph");
}

function drawGraph(timeArray, heightArray) {
    var c = document.getElementById("GraphCanvas");
    if (!c) {
        console.error("Canvas element not found");
        return;
    }
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, c.width, c.height);

    var labelStep = Math.max(1, Math.floor(heightArray.length / 5));
    var xAxisLabels = heightArray
        .filter((_, index) => index % labelStep === 0)
        .map(val => val.toString());

    console.log("xAxisLabels:", xAxisLabels);

    var TSHline = new RGraph.Line({
        id: "GraphCanvas",
        data: timeArray,
        options: {
            colors: ["blue"],
            xaxis: true,
            xaxisLabels: xAxisLabels, 
            xaxisPosition: "bottom",
            yaxis: true,
            yaxisScaleDecimals: 2,
            marginLeft: 50,
            marginBottom: 50, 
            tickmarksSize: 5,
            title: "Projectile",
            textSize: 5,
            textColor: "#000000",
            xaxisLabelsSize: 5, 
            xaxisLabelsCount: xAxisLabels.length, 
            xaxisLabelsOffsety: 5, 
        },
    }).draw();

    console.log("RGraph Line Object:", TSHline);
}

function labelAxes() {
    var c = document.getElementById("GraphCanvas");
    var ctx = c.getContext("2d");
    ctx.save();
    ctx.font = "11px Georgia";
    ctx.fillStyle = "green";
    ctx.textAlign = "center";

    // X-axis label
    ctx.fillText("height (m)", 400, 440);

    // Y-axis label (rotated)
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("time (s)", -240, 10);
    ctx.restore();
}

function resizeGraph() {
    if ($(window).width() < 700) {
        $("#GraphCanvas").css({ width: $(window).width() - 50 });
    }
}
