from rest_framework.throttling import AnonRateThrottle
from rest_framework.exceptions import Throttled

class LoginThrottle(AnonRateThrottle):
    scope = "login"

    def throttle_failure(self):
        wait_time = self.wait()
        raise Throttled(
            detail=f"Too many failed login attempts. Please try again in " +  f"{wait_time:.0f}" + "seconds"
        )
