const mysql = require('mysql2');
const express = require("express");
const app = express();
const path = require("path");
const ejsMate = require("ejs-mate");

app.engine("ejs", ejsMate);
app.set("view engine","ejs");
app.set("views", path.join(__dirname,"/views"));

app.use(express.static(path.join(__dirname,"public")));
app.use(express.urlencoded({extended:true}));
app.use(express.json());

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'showroom',
  password: '251077'
});


app.get("/vehicles", (req, res) => {
    const q = `
        SELECT v.vehicle_id, v.cost, v.no_plate, v.car_type, v.model, v.brand,
               v.mfg_year, v.colour, v.fuel_type, v.mileage, v.seating_capacity,
               v.pollution_control, v.safety_rating,
               v.showroom_id, s.name AS showroom_name,
               v.insurance_id, i.bank_name AS insurance_bank
        FROM vehicles v
        LEFT JOIN showroom s ON v.showroom_id = s.showroom_id
        LEFT JOIN insurance i ON v.insurance_id = i.insurance_id
        ORDER BY v.vehicle_id DESC
    `;

    connection.query(q, (err, results) => {
        if (err) {
            console.error("Error fetching vehicles:", err);
            return res.status(500).send("Database error");
        }
        res.render("vehiclesList", { vehicles: results });
    });
});


app.get("/regVehicle/:id", (req, res) => {
    let {id} = req.params;
    let q = `SELECT * FROM vehicles WHERE vehicle_id = ${id}`;
    connection.query(q,(err,result)=>{
        const vehicle = result[0];
        res.render("regVehicle", { vehicle });
    });
});

app.post("/regCustomer/:vehicle_id", (req, res) => {
    const vehicle_id = req.params.vehicle_id;
    const {
        name,
        phone,
        email,
        address,
        driving_license,
        adhaar_no,
        test_drive
    } = req.body;

    const q = `
        INSERT INTO customer
        (name, phone, email, address, driving_license, adhaar_no, test_drive, vehicle_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    connection.query(
        q,
        [name, phone, email, address, driving_license, adhaar_no, test_drive, vehicle_id],
        (err, result) => {
            if (err) {
                console.error("Insert Error:", err);
                return res.status(500).send("Database insert failed: " + err.message);
            }
            res.redirect("/");
        }
    );
});

app.get("/customer", (req, res) => {
    const q = `
        SELECT c.customer_id, c.name, c.phone, c.email, c.address,
               c.driving_license, c.adhaar_no, c.test_drive,
               v.vehicle_id, v.brand, v.model, v.no_plate
        FROM customer c
        LEFT JOIN vehicles v ON c.vehicle_id = v.vehicle_id
        ORDER BY c.customer_id DESC
    `;

    connection.query(q, (err, results) => {
        if (err) {
            console.error("Error fetching customers:", err);
            return res.status(500).send("Database error");
        }
        res.render("customerList", { customers: results });
    });
});


app.get("/insurance", (req,res)=>{
    const q = "SELECT * FROM insurance";
    connection.query(q, (err, results) => {
        if (err) {
            console.error("Error fetching customers:", err);
            return res.status(500).send("Database error");
        }
        res.render("insuranceList", { insurances: results });
    });
})

app.get("/showroom", (req, res) => {
    const q = "SELECT * FROM showroom";
    connection.query(q, (err, results) => {
        if (err) {
            console.error("Error fetching showrooms:", err);
            return res.status(500).send("Database error");
        }
        res.render("showroomList", { showrooms: results });
    });
});

app.get("/sale", (req, res) => {
    const q = `
        SELECT s.sale_id, s.date_of_sale, s.target_price, s.quantity,
               v.vehicle_id, v.brand, v.model, v.no_plate
        FROM sales s
        LEFT JOIN vehicles v ON s.vehicle_id = v.vehicle_id
        ORDER BY s.sale_id DESC
    `;

    connection.query(q, (err, results) => {
        if (err) {
            console.error("Error fetching sales:", err);
            return res.status(500).send("Database error");
        }
        res.render("salesList", { sales: results });
    });
});



app.listen(8080,()=>{
    console.log("Server listening at port 8080");
});