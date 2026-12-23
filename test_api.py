import uuid
import pytest


class TestPublicContent:
    def test_categories_are_listed(self, client):
        r = client.get("/categories")
        assert r.status_code == 200
        folders = r.json()
        assert len(folders) > 0
        for f in folders:
            assert f["id"] and f["name"] and f["slug"]
            assert isinstance(f["photo_count"], int)

    def test_category_page_has_photos_list(self, client):
        slug = client.get("/categories").json()[0]["slug"]
        r = client.get(f"/categories/{slug}")
        assert r.status_code == 200
        body = r.json()
        assert body["slug"] == slug
        assert isinstance(body["photos"], list)

    def test_unknown_category_is_404(self, client):
        assert client.get(f"/categories/no-such-folder-{uuid.uuid4().hex[:6]}").status_code == 404

    def test_unknown_photo_is_404(self, client):
        assert client.get(f"/photos/{uuid.uuid4()}/file").status_code == 404
        assert client.get(f"/site-images/{uuid.uuid4()}/file").status_code == 404

    def test_site_content_has_every_section(self, client):
        r = client.get("/site")
        assert r.status_code == 200
        site = r.json()
        for key in ["hero_slides", "stats", "about", "services", "gallery", "why", "steps", "reviews", "faq", "contact", "footer"]:
            assert key in site
        assert all(isinstance(s["value"], int) for s in site["stats"])
        assert site["contact"]["phone"]


class TestEnquiries:
    def test_visitor_can_send_enquiry_without_login(self, client):
        payload = {"event_type": "Haldi Decoration", "city": "Ahmedabad", "guest_count": 120,
                   "event_date": "2027-01-20", "customer_name": "CI Test", "phone": "+919000000000", "note": "automated test"}
        r = client.post("/inquiries", json=payload)
        assert r.status_code == 200
        body = r.json()
        assert body["id"] and body["status"] == "new"
        assert body["user_id"] is None

    @pytest.mark.parametrize("payload", [{}, {"event_type": "x"}, {"event_type": "Haldi", "city": "A", "guest_count": 0,
                                                                    "event_date": "2027", "customer_name": "Z", "phone": "1"}])
    def test_invalid_enquiry_is_rejected(self, client, payload):
        assert client.post("/inquiries", json=payload).status_code == 422


class TestAdminIsProtected:
    @pytest.mark.parametrize("method,path", [
        ("GET", "/inquiries"),
        ("GET", "/my/inquiries"),
        ("GET", "/me"),
        ("GET", "/users"),
        ("PUT", "/admin/site"),
        ("POST", "/admin/categories"),
        ("PATCH", "/admin/categories/some-id"),
        ("DELETE", "/admin/categories/some-id"),
        ("DELETE", "/admin/photos/some-id"),
        ("PATCH", "/users/some-id/role"),
    ])
    def test_requires_login(self, client, method, path):
        r = client.request(method, path, json={})
        assert r.status_code == 401, f"{method} {path} -> {r.status_code}"

    def test_photo_upload_requires_login(self, client):
        files = {"file": ("x.jpg", b"not-really-an-image", "image/jpeg")}
        assert client.post("/admin/categories/some-id/photos", files=files).status_code == 401
        assert client.post("/admin/site/images", files=files).status_code == 401

    def test_garbage_token_is_rejected(self, client):
        r = client.get("/inquiries", headers={"Authorization": "Bearer not-a-real-token"})
        assert r.status_code in (401, 503)
