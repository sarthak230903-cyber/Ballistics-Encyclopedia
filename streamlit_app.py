import streamlit as st
import json, numpy as np, os
from PIL import Image
import plotly.graph_objects as go
import plotly.express as px
import pandas as pd
from pathlib import Path

st.set_page_config(page_title="BallisticLens", page_icon="🎯", layout="wide")

ROOT = Path(__file__).parent

# ── helpers ──────────────────────────────────────────────────────────────────
@st.cache_data
def load_firearms():
    with open(ROOT / "data/firearms.json") as f:
        return json.load(f)

@st.cache_data
def load_embeddings():
    p = ROOT / "data/gun-embeddings-py.json"
    if not p.exists():
        return []
    with open(p) as f:
        return json.load(f)

def extract_features(pil_img):
    img = pil_img.convert("RGB").resize((128, 128), Image.LANCZOS)
    px_arr = np.array(img, dtype=np.float32) / 255.0
    feats = []
    for c in range(3):
        h, _ = np.histogram(px_arr[:, :, c], bins=32, range=(0, 1))
        h = h.astype(np.float32)
        feats.append(h / (h.sum() + 1e-8))
    gh, gw = 128 // 8, 128 // 8
    for i in range(8):
        for j in range(8):
            cell = px_arr[i*gh:(i+1)*gh, j*gw:(j+1)*gw]
            feats.append(cell.mean(axis=(0, 1)))
    gray = px_arr.mean(axis=2)
    feats.append(np.array([gray.mean(), gray.std(),
        np.percentile(gray,10), np.percentile(gray,25),
        np.percentile(gray,75), np.percentile(gray,90),
        gray.max(), gray.min()], dtype=np.float32))
    feat = np.concatenate([f.flatten() for f in feats])
    norm = np.linalg.norm(feat)
    return feat / (norm + 1e-8)

def cosine_sim(a, b):
    a, b = np.array(a), np.array(b)
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-8))

ID_TO_IMG = {
    "ak-47":       "data/firearm_images_classified/Assault Rifles/AK-47 assault rifle/Image_1.jpg",
    "ar-15":       "data/firearm_images_classified/Assault Rifles/AR-15 rifle/Image_1.jpg",
    "famas":       "data/firearm_images_classified/Assault Rifles/FAMAS assault rifle/Image_1.jpg",
    "hk416":       "data/firearm_images_classified/Assault Rifles/HK416 assault rifle/Image_1.jpg",
    "g36":         "data/firearm_images_classified/Assault Rifles/Heckler & Koch G36/Image_1.jpg",
    "m16a4":       "data/firearm_images_classified/Assault Rifles/M16A4 rifle/Image_1.jpg",
    "m4a1":        "data/firearm_images_classified/Assault Rifles/M4A1 carbine/Image_1.jpg",
    "scar-h":      "data/firearm_images_classified/Assault Rifles/SCAR-H battle rifle/Image_1.jpg",
    "scar-l":      "data/firearm_images_classified/Assault Rifles/SCAR-L assault rifle/Image_1.jpg",
    "aug":         "data/firearm_images_classified/Assault Rifles/Steyr AUG/Image_1.jpg",
    "beretta-m9":  "data/firearm_images_classified/Pistols/Beretta M9 pistol/Image_1.png",
    "cz-75":       "data/firearm_images_classified/Pistols/CZ 75 pistol/Image_1.jpg",
    "colt-m1911":  "data/firearm_images_classified/Pistols/Colt M1911 pistol/Image_1.jpg",
    "desert-eagle":"data/firearm_images_classified/Pistols/Desert Eagle pistol/Image_1.jpg",
    "glock-17":    "data/firearm_images_classified/Pistols/Glock 17 pistol/Image_1.jpg",
    "glock-19":    "data/firearm_images_classified/Pistols/Glock 19 pistol/Image_1.jpg",
    "makarov-pm":  "data/firearm_images_classified/Pistols/Makarov PM pistol/Image_1.jpg",
    "sig-p320":    "data/firearm_images_classified/Pistols/SIG P320 pistol/Image_1.jpg",
    "sw-mp-20":    "data/firearm_images_classified/Pistols/Smith & Wesson M&P 2.0 pistol/Image_1.png",
    "walther-ppk": "data/firearm_images_classified/Pistols/Walther PPK pistol/Image_1.jpg",
    "benelli-m4":  "data/firearm_images_classified/Shotguns/Benelli M4 shotgun/Image_1.jpg",
    "mossberg-500":"data/firearm_images_classified/Shotguns/Mossberg 500 shotgun/Image_1.jpg",
    "remington-870":"data/firearm_images_classified/Shotguns/Remington 870 shotgun/Image_1.jpg",
    "spas-12":     "data/firearm_images_classified/Shotguns/SPAS-12 shotgun/Image_1.jpg",
    "p90":         "data/firearm_images_classified/SMGs/FN P90 submachine gun/Image_1.png",
    "kriss-vector":"data/firearm_images_classified/SMGs/Kriss Vector submachine gun/Image_1.jpeg",
    "mp5":         "data/firearm_images_classified/SMGs/MP5 submachine gun/Image_1.jpg",
    "mp7":         "data/firearm_images_classified/SMGs/MP7 submachine gun/Image_1.jpg",
    "uzi":         "data/firearm_images_classified/SMGs/UZI submachine gun/Image_1.jpg",
    "awm":         "data/firearm_images_classified/Sniper Rifles/AWM sniper rifle/Image_1.png",
    "barrett-m82": "data/firearm_images_classified/Sniper Rifles/Barrett M82 sniper rifle/Image_1.jpg",
    "cheytac-m200":"data/firearm_images_classified/Sniper Rifles/CheyTac M200 Intervention sniper rifle/Image_1.jpg",
    "dragunov-svd":"data/firearm_images_classified/Sniper Rifles/Dragunov SVD sniper rifle/Image_1.jpg",
    "remington-700":"data/firearm_images_classified/Sniper Rifles/Remington 700 sniper rifle/Image_1.jpg",
}

TYPE_COLOR = {
    "Assault Rifle": "#22c55e", "Battle Rifle": "#86efac",
    "Pistol": "#60a5fa", "Shotgun": "#fbbf24",
    "SMG": "#c084fc", "Sniper Rifle": "#f87171",
}

def get_img(gun_id):
    p = ROOT / ID_TO_IMG.get(gun_id, "")
    return Image.open(p) if p.exists() else None

def show_ballistic_dashboard(gun):
    b = gun["ballistics"]
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Muzzle Velocity", b["muzzleVelocity"])
    c2.metric("Muzzle Energy", b["muzzleEnergy"])
    c3.metric("Effective Range", b["effectiveRange"])
    c4.metric("Rate of Fire", b["rateOfFire"])

    c5, c6, c7, c8 = st.columns(4)
    c5.metric("Max Range", b["maxRange"])
    c6.metric("Penetration", f"{b['penetrationRating']}/10")
    c7.metric("Magazine", gun["magazineCapacity"])
    c8.metric("Weight", gun["weight"])

    # Bullet drop chart
    drop_data = b["bulletDrop"]
    ranges = [50, 100, 200, 300, 500]
    drops = []
    for r in ranges:
        raw = drop_data.get(f"{r}m", "0 in").replace(" in","").replace("+","")
        try: drops.append(float(raw))
        except: drops.append(0.0)
    fig = px.line(x=[f"{r}m" for r in ranges], y=drops,
        labels={"x": "Range", "y": "Bullet Drop (in)"},
        title="Bullet Drop Profile", markers=True,
        color_discrete_sequence=["#00ff88"])
    fig.update_layout(paper_bgcolor="#111113", plot_bgcolor="#111113",
        font_color="#fafafa", title_font_color="#00ff88")
    fig.update_traces(line_width=2.5)
    st.plotly_chart(fig, use_container_width=True)

# ── Sidebar ───────────────────────────────────────────────────────────────────
firearms = load_firearms()
embeddings = load_embeddings()

st.sidebar.markdown("## 🎯 BallisticLens")
st.sidebar.caption("Firearm Ballistics Encyclopedia")
page = st.sidebar.radio("Navigate", ["🏠 Home", "🔍 Image Search", "📊 Explore", "⚖️ Compare"])
st.sidebar.divider()
st.sidebar.warning("⚠️ Educational purposes only.")

# ── HOME ─────────────────────────────────────────────────────────────────────
if page == "🏠 Home":
    st.markdown("# 🎯 BallisticLens")
    st.markdown("### AI-Powered Firearm Ballistics Encyclopedia")
    st.divider()

    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Total Firearms", "34")
    c2.metric("Categories", "5")
    c3.metric("AI Image Search", "Local · No API")
    c4.metric("Data Points", "500+")
    st.divider()

    # Category breakdown bar
    cat_counts = {}
    for g in firearms:
        t = g["type"]
        cat_counts[t] = cat_counts.get(t, 0) + 1
    fig = px.bar(x=list(cat_counts.keys()), y=list(cat_counts.values()),
        color=list(cat_counts.keys()),
        color_discrete_map={k: TYPE_COLOR.get(k,"#aaa") for k in cat_counts},
        labels={"x": "Category", "y": "Count"}, title="Firearms by Category")
    fig.update_layout(paper_bgcolor="#111113", plot_bgcolor="#111113",
        font_color="#fafafa", showlegend=False)
    st.plotly_chart(fig, use_container_width=True)

    st.markdown("### Featured Firearms")
    featured_ids = ["ak-47", "barrett-m82", "glock-17", "mp5", "spas-12", "p90"]
    cols = st.columns(3)
    for i, fid in enumerate(featured_ids):
        gun = next((g for g in firearms if g["id"] == fid), None)
        if not gun: continue
        with cols[i % 3]:
            img = get_img(fid)
            if img: st.image(img, use_container_width=True)
            st.markdown(f"**{gun['name']}**")
            st.caption(f"{gun['type']} · {gun['caliber']}")
            st.caption(f"Effective Range: {gun['ballistics']['effectiveRange']}")

# ── IMAGE SEARCH ──────────────────────────────────────────────────────────────
elif page == "🔍 Image Search":
    st.markdown("# 🔍 Image Search")
    st.markdown("Upload a firearm image — the local AI identifies it and shows full ballistic data.")
    st.caption("🧠 Runs 100% on-device · No API key required · Trained on 34 firearms")
    st.divider()

    if not embeddings:
        st.error("Embeddings not found. Run: `python scripts/precompute_py_embeddings.py`")
        st.stop()

    uploaded = st.file_uploader("Drop or click to upload a firearm image", type=["jpg","jpeg","png","webp"])

    if uploaded:
        query_img = Image.open(uploaded)
        col_img, col_result = st.columns([1, 2])
        with col_img:
            st.image(query_img, caption="Your uploaded image", use_container_width=True)

        with st.spinner("Analyzing image with local AI..."):
            q_feat = extract_features(query_img)
            sims = [(e["id"], cosine_sim(q_feat, e["embedding"])) for e in embeddings]
            sims.sort(key=lambda x: x[1], reverse=True)
            top3 = sims[:3]

        best_id, best_sim = top3[0]
        best_gun = next((g for g in firearms if g["id"] == best_id), None)

        with col_result:
            st.success(f"**Best Match: {best_gun['name']}**")
            conf = max(0.0, (best_sim - 0.5) * 200)
            st.progress(min(1.0, conf / 100), text=f"Similarity: {best_sim*100:.1f}%")
            st.caption(f"{best_gun['fullName']} · {best_gun['type']} · {best_gun['caliber']}")
            st.caption(f"{best_gun['countryFlag']} {best_gun['countryOfOrigin']} · {best_gun['yearIntroduced']}")

            if len(top3) > 1:
                st.markdown("**Alternative matches:**")
                for alt_id, alt_sim in top3[1:]:
                    alt = next((g for g in firearms if g["id"] == alt_id), None)
                    if alt:
                        st.caption(f"• {alt['name']} ({alt_sim*100:.1f}%)")

        st.divider()
        if best_gun:
            st.markdown(f"## {best_gun['name']} — Ballistic Data")
            st.markdown(f"*{best_gun['description']}*")
            show_ballistic_dashboard(best_gun)

            ref_img = get_img(best_id)
            if ref_img:
                with st.expander("Reference image from dataset"):
                    st.image(ref_img, width=400)

# ── EXPLORE ───────────────────────────────────────────────────────────────────
elif page == "📊 Explore":
    st.markdown("# 📊 Explore Firearms")
    st.divider()

    col_f1, col_f2 = st.columns([1, 2])
    with col_f1:
        cats = ["All"] + sorted(set(g["type"] for g in firearms))
        sel_cat = st.selectbox("Category", cats)
    with col_f2:
        search = st.text_input("Search by name or caliber", placeholder="e.g. AK, 9mm, Glock...")

    filtered = firearms
    if sel_cat != "All":
        filtered = [g for g in filtered if g["type"] == sel_cat]
    if search:
        q = search.lower()
        filtered = [g for g in filtered if q in g["name"].lower() or q in g["caliber"].lower()
                    or q in g["manufacturer"].lower()]

    st.caption(f"Showing {len(filtered)} firearms")
    st.divider()

    cols = st.columns(3)
    for i, gun in enumerate(filtered):
        with cols[i % 3]:
            with st.container(border=True):
                img = get_img(gun["id"])
                if img:
                    st.image(img, use_container_width=True)
                color = TYPE_COLOR.get(gun["type"], "#aaa")
                st.markdown(f"**{gun['name']}**")
                st.caption(f":blue[{gun['type']}] · {gun['caliber']}")
                c1, c2 = st.columns(2)
                c1.metric("Velocity", gun["ballistics"]["muzzleVelocity"], label_visibility="collapsed")
                c2.metric("Range", gun["ballistics"]["effectiveRange"], label_visibility="collapsed")
                with st.expander("Full specs"):
                    show_ballistic_dashboard(gun)
                    st.markdown(f"**Manufacturer:** {gun['manufacturer']}")
                    st.markdown(f"**Country:** {gun['countryFlag']} {gun['countryOfOrigin']}")
                    st.markdown(f"**Year:** {gun['yearIntroduced']}")
                    st.markdown(f"**Action:** {gun['action']}")
                    st.markdown(f"**Barrel:** {gun['barrelLength']} · **OAL:** {gun['overallLength']}")
                    st.markdown(f"*{gun['description']}*")

# ── COMPARE ───────────────────────────────────────────────────────────────────
elif page == "⚖️ Compare":
    st.markdown("# ⚖️ Compare Firearms")
    st.markdown("Select two firearms for a head-to-head ballistic comparison.")
    st.divider()

    names = [g["name"] for g in firearms]
    ids   = [g["id"]   for g in firearms]

    col_a, col_b = st.columns(2)
    with col_a:
        st.markdown("#### 🟢 Firearm A")
        left_name  = st.selectbox("Select Firearm A", names, index=0, key="left")
    with col_b:
        st.markdown("#### 🔵 Firearm B")
        right_name = st.selectbox("Select Firearm B", names, index=1, key="right")

    left  = next(g for g in firearms if g["name"] == left_name)
    right = next(g for g in firearms if g["name"] == right_name)

    # Score
    metrics_pairs = [
        ("Velocity",    left["ballistics"]["muzzleVelocityNum"],  right["ballistics"]["muzzleVelocityNum"],  True),
        ("Energy",      left["ballistics"]["muzzleEnergyNum"],    right["ballistics"]["muzzleEnergyNum"],    True),
        ("Range",       left["ballistics"]["effectiveRangeNum"],  right["ballistics"]["effectiveRangeNum"],  True),
        ("Magazine",    left["magazineCapacityNum"],               right["magazineCapacityNum"],               True),
        ("Rate of Fire",left["ballistics"]["rateOfFireNum"],      right["ballistics"]["rateOfFireNum"],      True),
        ("Penetration", left["ballistics"]["penetrationRating"],  right["ballistics"]["penetrationRating"],  True),
        ("Weight",      left["weightKg"],                          right["weightKg"],                          False),  # lower=better
    ]
    ls = sum(1 for _,lv,rv,hi in metrics_pairs if (lv>rv if hi else lv<rv))
    rs = sum(1 for _,lv,rv,hi in metrics_pairs if (rv>lv if hi else rv<lv))

    sc1, sc2, sc3 = st.columns([2,1,2])
    sc1.markdown(f"<h2 style='color:#00ff88;text-align:center'>{ls}</h2>", unsafe_allow_html=True)
    sc1.markdown(f"<p style='color:#00ff88;text-align:center'><b>{left['name']}</b></p>", unsafe_allow_html=True)
    sc2.markdown("<h2 style='text-align:center'>⚔️</h2>", unsafe_allow_html=True)
    sc2.markdown(f"<p style='text-align:center;color:#aaa'>metrics won</p>", unsafe_allow_html=True)
    sc3.markdown(f"<h2 style='color:#60a5fa;text-align:center'>{rs}</h2>", unsafe_allow_html=True)
    sc3.markdown(f"<p style='color:#60a5fa;text-align:center'><b>{right['name']}</b></p>", unsafe_allow_html=True)

    st.divider()
    tab1, tab2, tab3 = st.tabs(["📊 Stats", "📈 Charts", "📋 Full Specs"])

    with tab1:
        for label, lv, rv, higher_better in metrics_pairs:
            unit_map = {"Velocity":"m/s","Energy":"J","Range":"m","Magazine":"rds",
                        "Rate of Fire":"RPM","Penetration":"/10","Weight":"kg"}
            unit = unit_map.get(label, "")
            mx = max(lv, rv, 1)
            lp, rp = lv/mx, rv/mx
            lwin = (lv>rv) if higher_better else (lv<rv)
            rwin = (rv>lv) if higher_better else (rv<lv)
            c1, c2, c3 = st.columns([2,3,2])
            c1.markdown(f"<span style='color:{'#00ff88' if lwin else '#aaa'}'><b>{lv:,} {unit}</b></span>",
                        unsafe_allow_html=True)
            c2.markdown(f"<center><small>{label}</small></center>", unsafe_allow_html=True)
            c3.markdown(f"<span style='color:{'#60a5fa' if rwin else '#aaa'};float:right'><b>{rv:,} {unit}</b></span>",
                        unsafe_allow_html=True)
            # Dual progress bars
            b1, b2 = st.columns(2)
            b1.progress(lp)
            b2.progress(rp)

    with tab2:
        # Radar chart
        labels = ["Velocity","Energy","Range","Magazine","Rate of Fire","Penetration"]
        maxes  = [1200, 16000, 2000, 100, 1200, 10]
        lvals  = [left["ballistics"]["muzzleVelocityNum"],  left["ballistics"]["muzzleEnergyNum"],
                  left["ballistics"]["effectiveRangeNum"],  left["magazineCapacityNum"],
                  left["ballistics"]["rateOfFireNum"],      left["ballistics"]["penetrationRating"]]
        rvals  = [right["ballistics"]["muzzleVelocityNum"], right["ballistics"]["muzzleEnergyNum"],
                  right["ballistics"]["effectiveRangeNum"], right["magazineCapacityNum"],
                  right["ballistics"]["rateOfFireNum"],     right["ballistics"]["penetrationRating"]]
        ln = [min(100, round(v/m*100)) for v,m in zip(lvals, maxes)]
        rn = [min(100, round(v/m*100)) for v,m in zip(rvals, maxes)]
        fig = go.Figure()
        fig.add_trace(go.Scatterpolar(r=ln+[ln[0]], theta=labels+[labels[0]],
            fill="toself", name=left["name"], line_color="#00ff88", fillcolor="rgba(0,255,136,0.1)"))
        fig.add_trace(go.Scatterpolar(r=rn+[rn[0]], theta=labels+[labels[0]],
            fill="toself", name=right["name"], line_color="#60a5fa", fillcolor="rgba(96,165,250,0.1)"))
        fig.update_layout(polar=dict(bgcolor="#111113",
            radialaxis=dict(visible=True, range=[0,100], gridcolor="#333")),
            paper_bgcolor="#111113", font_color="#fafafa", legend_font_color="#fafafa")
        st.plotly_chart(fig, use_container_width=True)

        # Bar chart
        bar_labels = ["Muzzle Velocity\n(m/s)","Eff. Range\n(m)","Magazine\n(rds)","Weight\n(kg×10)"]
        lbar = [left["ballistics"]["muzzleVelocityNum"], left["ballistics"]["effectiveRangeNum"],
                left["magazineCapacityNum"], left["weightKg"]*10]
        rbar = [right["ballistics"]["muzzleVelocityNum"], right["ballistics"]["effectiveRangeNum"],
                right["magazineCapacityNum"], right["weightKg"]*10]
        fig2 = go.Figure(data=[
            go.Bar(name=left["name"],  x=bar_labels, y=lbar, marker_color="#00ff88"),
            go.Bar(name=right["name"], x=bar_labels, y=rbar, marker_color="#60a5fa"),
        ])
        fig2.update_layout(barmode="group", paper_bgcolor="#111113", plot_bgcolor="#111113",
            font_color="#fafafa", legend_font_color="#fafafa")
        st.plotly_chart(fig2, use_container_width=True)

    with tab3:
        rows = [
            ("Full Name",       left["fullName"],                          right["fullName"]),
            ("Manufacturer",    left["manufacturer"],                      right["manufacturer"]),
            ("Country",         f"{left['countryFlag']} {left['countryOfOrigin']}",
                                f"{right['countryFlag']} {right['countryOfOrigin']}"),
            ("Year",            str(left["yearIntroduced"]),               str(right["yearIntroduced"])),
            ("Caliber",         left["caliber"],                           right["caliber"]),
            ("Action",          left["action"],                            right["action"]),
            ("Weight",          left["weight"],                            right["weight"]),
            ("Barrel Length",   left["barrelLength"],                      right["barrelLength"]),
            ("Overall Length",  left["overallLength"],                     right["overallLength"]),
            ("Magazine",        left["magazineCapacity"],                  right["magazineCapacity"]),
            ("Muzzle Velocity", left["ballistics"]["muzzleVelocity"],      right["ballistics"]["muzzleVelocity"]),
            ("Muzzle Energy",   left["ballistics"]["muzzleEnergy"],        right["ballistics"]["muzzleEnergy"]),
            ("Effective Range", left["ballistics"]["effectiveRange"],      right["ballistics"]["effectiveRange"]),
            ("Max Range",       left["ballistics"]["maxRange"],            right["ballistics"]["maxRange"]),
            ("Rate of Fire",    left["ballistics"]["rateOfFire"],          right["ballistics"]["rateOfFire"]),
            ("Penetration",     f"{left['ballistics']['penetrationRating']}/10",
                                f"{right['ballistics']['penetrationRating']}/10"),
        ]
        df = pd.DataFrame(rows, columns=["Specification", left["name"], right["name"]])
        st.dataframe(df, use_container_width=True, hide_index=True)

        img1, img2 = st.columns(2)
        with img1:
            li = get_img(left["id"])
            if li: st.image(li, caption=left["name"], use_container_width=True)
        with img2:
            ri = get_img(right["id"])
            if ri: st.image(ri, caption=right["name"], use_container_width=True)
