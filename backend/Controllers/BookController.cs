using backend.Data;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BookController(BookstoreContext context) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetBooks(
        [FromQuery] int pageSize = 5,
        [FromQuery] int pageNum = 1,
        [FromQuery] string sortBy = "title",
        [FromQuery] string? category = null)
    {
        if (pageSize < 1)
        {
            pageSize = 5;
        }

        if (pageNum < 1)
        {
            pageNum = 1;
        }

        IQueryable<Book> query = context.Books;

        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(b => b.Classification == category);
        }

        if (string.Equals(sortBy, "numPages", StringComparison.OrdinalIgnoreCase))
        {
            query = query.OrderBy(b => b.NumPages);
        }
        else if (string.Equals(sortBy, "title", StringComparison.OrdinalIgnoreCase))
        {
            query = query.OrderBy(b => b.Title);
        }
        else
        {
            query = query.OrderBy(b => b.Title);
        }

        var skip = (pageNum - 1) * pageSize;

        var totalCount = await query.CountAsync();
        var books = await query
            .Skip(skip)
            .Take(pageSize)
            .ToListAsync();

        return Ok(new { books, totalCount });
    }

    [HttpGet("categories")]
    public IActionResult GetCategories()
    {
        var categories = context.Books
            .Select(b => b.Classification)
            .Distinct()
            .OrderBy(c => c)
            .ToList();

        return Ok(categories);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetBook(int id)
    {
        var book = await context.Books.FindAsync(id);
        if (book == null) return NotFound();
        return Ok(book);
    }

    [HttpPost]
    public async Task<IActionResult> AddBook([FromBody] BookInputDto input)
    {
        var book = new Book
        {
            Title = input.Title,
            Author = input.Author,
            Publisher = input.Publisher,
            ISBN = input.ISBN,
            Classification = input.Classification,
            NumPages = input.NumPages,
            Price = input.Price,
        };
        context.Books.Add(book);
        await context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetBook), new { id = book.BookId }, book);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateBook(int id, [FromBody] BookInputDto input)
    {
        var book = await context.Books.FindAsync(id);
        if (book == null) return NotFound();

        book.Title = input.Title;
        book.Author = input.Author;
        book.Publisher = input.Publisher;
        book.ISBN = input.ISBN;
        book.Classification = input.Classification;
        book.NumPages = input.NumPages;
        book.Price = input.Price;

        await context.SaveChangesAsync();
        return Ok(book);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteBook(int id)
    {
        var book = await context.Books.FindAsync(id);
        if (book == null) return NotFound();

        context.Books.Remove(book);
        await context.SaveChangesAsync();
        return NoContent();
    }
}

public class BookInputDto
{
    public required string Title { get; set; }
    public required string Author { get; set; }
    public required string Publisher { get; set; }
    public required string ISBN { get; set; }
    public required string Classification { get; set; }
    public int NumPages { get; set; }
    public decimal Price { get; set; }
}
