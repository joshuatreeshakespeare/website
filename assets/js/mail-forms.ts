import { mailtoUrl } from "./mailto-url.ts";

function fieldsOf(form: HTMLFormElement) {
  return [...form.querySelectorAll(".mail-field")].map((field) => ({
    label: (field.querySelector("label")?.textContent ?? "").replace(/\*$/, ""),
    value: field.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")?.value ?? "",
  }));
}

function emailFrom(form: HTMLFormElement): void {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const address = form.getAttribute("action")?.replace(/^mailto:/, "") ?? "";
    const subject = form.querySelector<HTMLInputElement>('input[name="subject"]')?.value ?? "";
    location.href = mailtoUrl(address, subject, fieldsOf(form));
  });
}

document.querySelectorAll<HTMLFormElement>("[data-mail-form]").forEach(emailFrom);
