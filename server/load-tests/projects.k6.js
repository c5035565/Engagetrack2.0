import http from "k6/http";
import { check, sleep } from "k6";

const BASE = __ENV.BASE_URL || "http://localhost:3000";

export const options = {
    vus: 20,            //20 virtual users at the same time
    duration: "1m",
    thresholds: {
        http_req_duration: ["p(90)<2000"], // 90% of requests under 2 seconds
        http_req_failed: ["rate<0.01"],    // fewer than 1% errors
    },
};

//login as the demo lecturer and share the token
export function setup() {
    const users = http.get(`${BASE}/api/demo/users`).json();
    const lecturer = users.find((u) => u.role === "Lecturer");
    const res = http.post(
        `${BASE}/api/demo/login`,
        JSON.stringify({ userId: lecturer.id }),
        { headers: { "Content-Type": "application/json" } },
    );
    return { token: res.json("token") };
}

export default function (data) {
    const params = { headers: { Authorization: `Bearer ${data.token}` } };

    const list = http.get(`${BASE}/api/projects?period=all`, params);
    check(list, { "project list is 200": (r) => r.status === 200 });

    const search = http.get(`${BASE}/api/projects?search=web`, params);
    check(search, { "search is 200": (r) => r.status === 200 });
    sleep(1); 
}