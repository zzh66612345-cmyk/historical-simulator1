"""Exercise court dialogue against a running OpenAI-compatible model, without an HTTP fixture."""
import os

from playwright.sync_api import expect, sync_playwright

from check_web import button, confirm_change, server


def check(browser, url):
    page = browser.new_page(viewport={"width": 1080, "height": 560}, service_workers="block")
    page.set_default_timeout(10000)
    page.goto(url + "/index.html")
    button(page, "开始游戏").click()
    button(page, "登基").click()
    page.evaluate("audience21(S.people.findIndex(person => person.name === '房玄龄'))")
    button(page, "设置对话模型").click()
    page.get_by_label("模型接口地址").fill(os.environ["HISTSIM_MODEL_ENDPOINT"])
    page.get_by_label("模型标识").fill(os.environ["HISTSIM_MODEL_NAME"])
    button(page, "应用对话设置").click()
    expect(page.get_by_role("status").filter(has_text="对话设置已应用")).to_be_visible()
    button(page.locator("#settings-center"), "返回").click()
    input_field = page.get_by_role("textbox", name="向臣僚发问或请拟诏令")
    send = button(page, "发送政务摘要和口谕")
    transcript = page.locator("#court-transcript21")
    start = page.evaluate("({cash:S.cash, grain:S.grain, local:S.regions[0].grain, orders:S.sim21.policies.length})")

    input_field.fill("本局国库现在有多少贯？请写出数字，不要拟令。")
    send.click()
    expect(transcript.locator("p")).to_have_count(2, timeout=100000)
    answer = transcript.locator("p").last.inner_text()
    assert str(start["cash"]) in answer.replace(",", "").replace("，", ""), answer
    expect(page.locator(".court-draft21")).to_have_count(0)
    print("PASS: live model answered with the current treasury balance", flush=True)

    input_field.fill("现在请拟一条可执行的政令，拨粮赈济凉州（州治 id 0）。请提交赈济政令。")
    with page.expect_response(lambda response: response.url.endswith("/v1/chat/completions") and
                              response.request.method == "POST", timeout=100000) as model:
        send.click()
    expect(transcript.locator("p")).to_have_count(4, timeout=100000)
    assert page.locator(".court-draft21").count(), model.value.json()["choices"][0]["message"]["content"]
    draft = page.locator(".court-draft21")
    expect(draft).to_contain_text("凉州")
    expect(draft).to_contain_text("2,200 石")
    assert page.evaluate("S.cash") == start["cash"]
    button(draft, "审核并颁布这项政令").click()
    confirm_change(page, "按上方列出的参数颁布此诏令？")
    expect(page.locator("#panel")).to_contain_text("召见诏令")
    assert page.evaluate("S.cash") == start["cash"] - 3000
    assert page.evaluate("S.grain") == start["grain"] - 2200
    assert page.evaluate("S.regions[0].grain") == start["local"] + 2200
    assert page.evaluate("S.sim21.policies.length") == start["orders"] + 1
    assert page.evaluate("JSON.parse(localStorage['historySimV1.tang-626']).sim21.policies.at(-1).title") == "召见诏令"
    print("PASS: live model drafted the policy; player approval executed and saved it", flush=True)
    page.close()


if __name__ == "__main__":
    with server() as url, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("HISTSIM_CHROMIUM"))
        check(browser, url)
        browser.close()
