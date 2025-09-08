# URL Shortener

Url Shortener

## Endpoints

1. `/` : [GET] Home testing endpoint
2. `/shorturls` : [POST] Endpoint responsible for url shortening
3. `/:shortcode`: [GET] Endpoint which user uses to access shortened url with provided shortcode
4. `/shorturls/:shortcode` : [GET] Endpoint which gives insights to user for the shortcode


## Usage

1. Install Node packages

    ```bash
    npm install
    ```

2. Start the server

    ```bash
    npm start
    ```

## Demo Images

1. Home page
    ![alt text](demo/home.png)

2. Short Url
    ![alt text](demo/shorturls.png)

3. Short Url Statistics
    ![alt text](demo/shorturls_statistics.png)
