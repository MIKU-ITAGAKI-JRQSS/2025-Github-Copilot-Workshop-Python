def test_index_page(client):
    resp = client.get('/')
    assert resp.status_code == 200
    data = resp.get_data(as_text=True)
    assert 'ポモドーロタイマー' in data
