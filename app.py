from flask import Flask, render_template, redirect, url_for, session, request
from services.auth import auth
from services.db import close_db, get_db
from services.ai import ai_bp
from config import Config
from werkzeug.middleware.proxy_fix import ProxyFix
import os
import uuid
from datetime import datetime

# --------------------------------------------------
# Flask App Configuration (IMPORTANT FOR /eric PATH)
# --------------------------------------------------
app = Flask(
    __name__,
    static_url_path="/eric/static"   # ensures static files load correctly
)

app.config.from_object(Config)
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.environ.get("SESSION_COOKIE_SECURE", "false").lower() == "true",
)

# tell Flask it is hosted under /eric
app.config["APPLICATION_ROOT"] = "/eric"
app.config["PREFERRED_URL_SCHEME"] = "http"

# fix reverse proxy headers from nginx
app.wsgi_app = ProxyFix(app.wsgi_app, x_prefix=1)

# register blueprints
app.register_blueprint(auth)
app.register_blueprint(ai_bp)
app.teardown_appcontext(close_db)


@app.after_request
def security_headers(response):
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)")
    return response

# -----------------------
# Landing Page
# -----------------------
@app.route("/")
def landing():
    return render_template("landing.html")

# -----------------------
# About Page
# -----------------------
@app.route("/about")
def about():
    return render_template("about.html")

# -----------------------
# Contact Page
# -----------------------
@app.route("/contact")
def contact():
    return render_template("contact.html")


@app.route("/healthz")
def healthz():
    return {"status": "ok", "service": "agrimarket"}

# -----------------------
# Home/Dashboard Redirect after login
# -----------------------
@app.route("/home")
def home():
    if "user_id" not in session:
        return redirect(url_for("auth.login"))

    role = session.get("role")

    if role == "admin":
        return redirect(url_for("manage_users"))
    elif role == "farmer":
        return redirect(url_for("products"))
    elif role == "buyer":
        return redirect(url_for("products"))
    else:
        return redirect(url_for("landing"))

# -----------------------
# Admin Manage Users
# -----------------------
@app.route("/admin/manage-users")
def manage_users():
    if "user_id" not in session or session.get("role") != "admin":
        return redirect(url_for("auth.login"))

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT id, name, phone, role FROM users")
    users = cur.fetchall()
    cur.close()

    return render_template("admin_users.html", users=users)

@app.route("/admin/edit-user/<user_id>")
def edit_user(user_id):
    return f"Edit user {user_id} page coming soon"

@app.route("/admin/delete-user/<user_id>")
def delete_user(user_id):
    return f"Delete user {user_id} page coming soon"

@app.route("/admin/dashboard")
def admin_dashboard():
    if "user_id" not in session or session.get("role") != "admin":
        return redirect(url_for("auth.login"))

    conn = get_db()
    cur = conn.cursor()

    cur.execute("SELECT id, name, phone, role FROM users")
    users = cur.fetchall()

    cur.execute("SELECT id, name, price, quantity FROM products")
    products = cur.fetchall()

    cur.close()
    return render_template("admin_dashboard.html", users=users, products=products)

# -----------------------
# Edit Product
# -----------------------
@app.route("/admin/edit-product/<product_id>", methods=["GET", "POST"])
def edit_product(product_id):
    if "user_id" not in session or session.get("role") != "admin":
        return redirect(url_for("auth.login"))

    conn = get_db()
    cur = conn.cursor()

    if request.method == "POST":
        name = request.form.get("name")
        price = request.form.get("price")
        quantity = request.form.get("quantity")

        cur.execute("""
            UPDATE products
            SET name = %s, price = %s, quantity = %s
            WHERE id = %s
        """, (name, price, quantity, product_id))
        conn.commit()
        cur.close()

        return redirect(url_for("admin_dashboard"))

    cur.execute("SELECT id, name, price, quantity FROM products WHERE id = %s", (product_id,))
    product = cur.fetchone()
    cur.close()

    return render_template("edit_product.html", product=product)

# -----------------------
# Delete Product
# -----------------------
@app.route("/admin/delete-product/<product_id>")
def delete_product(product_id):
    if "user_id" not in session or session.get("role") != "admin":
        return redirect(url_for("auth.login"))

    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM products WHERE id = %s", (product_id,))
    conn.commit()
    cur.close()

    return redirect(url_for("admin_dashboard"))

# -----------------------
# Products
# -----------------------
@app.route("/products", methods=["GET", "POST"])
def products():
    conn = get_db()
    cur = conn.cursor()

    if request.method == "POST" and session.get("role") == "farmer":
        name = request.form["name"]
        price = request.form["price"]
        quantity = request.form["quantity"]
        location = request.form["location"]

        cur.execute(
            "INSERT INTO products (id, name, price, quantity, location, farmer_id) VALUES (%s,%s,%s,%s,%s,%s)",
            (str(uuid.uuid4()), name, price, quantity, location, session["user_id"])
        )
        conn.commit()

    cur.execute("SELECT id, name, price, quantity, location FROM products")
    products_list = cur.fetchall()
    cur.close()

    return render_template("products.html", products=products_list)

# -----------------------
# Add To Cart
# -----------------------
@app.route("/add-to-cart/<product_id>", methods=["POST"])
def add_to_cart(product_id):
    if "user_id" not in session or session.get("role") != "buyer":
        return "Access denied", 403

    quantity = int(request.form.get("quantity", 1))

    conn = get_db()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS cart (
            id UUID PRIMARY KEY,
            user_id UUID,
            product_id UUID,
            quantity INTEGER
        )
    """)
    conn.commit()

    cur.execute(
        "SELECT id, quantity FROM cart WHERE user_id=%s AND product_id=%s",
        (session["user_id"], product_id)
    )
    item = cur.fetchone()

    if item:
        new_qty = item[1] + quantity
        cur.execute("UPDATE cart SET quantity=%s WHERE id=%s", (new_qty, item[0]))
    else:
        cur.execute(
            "INSERT INTO cart (id, user_id, product_id, quantity) VALUES (%s,%s,%s,%s)",
            (str(uuid.uuid4()), session["user_id"], product_id, quantity)
        )

    conn.commit()
    cur.close()

    return redirect(url_for("orders"))

# -----------------------
# Orders
# -----------------------
@app.route("/orders")
def orders():
    if "user_id" not in session:
        return redirect(url_for("auth.login"))

    conn = get_db()
    cur = conn.cursor()

    if session.get("role") == "buyer":
        cur.execute("""
            SELECT p.name, p.price, c.quantity
            FROM cart c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id=%s
        """, (session["user_id"],))
    else:
        cur.execute("""
            SELECT p.name, p.price, c.quantity, u.phone
            FROM cart c
            JOIN products p ON c.product_id = p.id
            JOIN users u ON c.user_id = u.id
            WHERE p.farmer_id=%s
        """, (session["user_id"],))

    orders_list = cur.fetchall()
    cur.close()

    return render_template("orders.html", orders=orders_list)

# --------------------------------------------------
# Run locally (not used in production with gunicorn)
# --------------------------------------------------
if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG", "false").lower() == "true")
