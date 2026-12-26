If the favourites page, if the user is not logged in, a accent-themed banner should be displayed with the following
text:
> You can enable price drop and daily/weekly/monthly digest notification to receive updates about your favourite
> products.
> To manage your preferences, please log in.

The "log in" should be a light button which takes the user to the login page.

If the user is logged in and on the favourites page, there is a new API endpoint `GET /notifications/digest/preferences`
(authenticated) which returns the current user's
notification digest
preference in the following format:

```go
const (
	DigestPreferenceDaily   = "daily"
	DigestPreferenceWeekly  = "weekly"
	DigestPreferenceMonthly = "monthly"
	DigestPreferenceNone    = "none"
)

type DigestPreference struct {
	Preference string `json:"preference"`
}
```

In the favourites page, if the user's preference is `none`, a red-themed banner should be displayed at the top of the
page with the following text:
> You are not receiving any digest emails. To receive updates about your favourite products, please enable digest emails
> in your notification preferences.

Add a link in the "notification settings" to take the user to the page `notifications/preferences` where they can change
their digest preference to one of the above. If the user is not logged in, a banner should be displayed with the
following text:
> You are not logged in. To manage your digest preferences, please log in.

The "log in" should be a light button which takes the user to the login page.

If the user is logged in, there should be a form with a select dropdown to choose one of the digest preferences. The
current preference should be selected by default. When the user changes their preference and submits the form, it should
make an authenticated `POST /notifications/digest/preferences` request with the following body:

```json
{
  "preference": "daily"
  // or "weekly", "monthly", "none"
}
```

If the request is successful, a success modal should be displayed. If it fails, an error modal should be displayed. The
user should be able to close the modal and try again.

The `notifications/preferences` page should be disallowed in robots.txt and should not be indexed by search engines.
