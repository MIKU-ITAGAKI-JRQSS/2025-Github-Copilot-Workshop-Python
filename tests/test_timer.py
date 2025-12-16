from timer import Timer


def test_timer_counts_down():
    t = Timer(10)
    assert t.remaining == 10
    assert not t.is_finished

    t.start()
    t.tick(1.5)
    assert 8.4 < t.remaining < 8.6  # allow float slight variance

    t.tick(8.6)
    assert t.remaining == 0
    assert t.is_finished


def test_pause_and_reset():
    t = Timer(5)
    t.start()
    t.tick(1)
    t.pause()
    rem = t.remaining
    t.tick(1)
    assert t.remaining == rem  # paused, no change
    t.reset()
    assert t.remaining == 5
    assert not t.is_finished
