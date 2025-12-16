class Timer:
    """シンプルなカウントダウンタイマーのロジック（純粋な計算部分）。

    使用例:
        t = Timer(25*60)
        t.tick(1.5)  # 1.5秒経過
        t.remaining  # 残り秒数（float）
    """

    def __init__(self, seconds: float):
        self._initial = float(seconds)
        self._remaining = float(seconds)
        self._running = False

    @property
    def remaining(self) -> float:
        return max(0.0, self._remaining)

    @property
    def is_finished(self) -> bool:
        return self._remaining <= 0

    def start(self):
        self._running = True

    def pause(self):
        self._running = False

    def reset(self):
        self._remaining = float(self._initial)
        self._running = False

    def tick(self, delta_seconds: float):
        """経過時間を進める。delta_seconds は正の値と想定する。"""
        if not self._running:
            return
        self._remaining -= float(delta_seconds)
        if self._remaining < 0:
            self._remaining = 0.0
